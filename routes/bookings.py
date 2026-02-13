from flask import Blueprint, request, jsonify, current_app
from models import Booking, Car, db
from datetime import datetime, date
from werkzeug.utils import secure_filename
import os
import uuid
from utils.telegram import send_telegram_notification
from utils.file_upload import handle_file_upload, validate_file

bookings_bp = Blueprint('bookings', __name__)

@bookings_bp.route('/', methods=['GET'])
def get_bookings():
    """Get all bookings with optional filtering"""
    try:
        # Get query parameters
        booking_id = request.args.get('id', '')
        status = request.args.get('status', '')
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 10))
        
        # Base query with eager loading
        query = db.session.query(Booking).options(
            db.joinedload(Booking.car)
        )
        
        # Apply filters
        if booking_id:
            query = query.filter(Booking.booking_id == booking_id)
        
        if status:
            query = query.filter(Booking.status == status)
        
        # Order by creation date (newest first)
        query = query.order_by(Booking.created_at.desc())
        
        # Get total count
        total_count = query.count()
        
        # Apply pagination
        offset = (page - 1) * limit
        bookings = query.offset(offset).limit(limit).all()
        
        if booking_id and bookings:
            return jsonify(bookings[0].to_dict())
        
        return jsonify({
            'bookings': [booking.to_dict() for booking in bookings],
            'total': total_count,
            'page': page,
            'limit': limit
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/', methods=['POST'])
def create_booking():
    """Create a new booking"""
    try:
        # Get form data
        data = request.form.to_dict()
        files = request.files
        
        # Debug logging
        print(f"\n{'='*50}")
        print(f"BOOKING REQUEST DEBUG")
        print(f"{'='*50}")
        print(f"Content-Type: {request.content_type}")
        print(f"Form fields: {list(data.keys())}")
        print(f"Form data: {data}")
        print(f"File fields: {list(files.keys())}")
        for key in files.keys():
            file = files[key]
            print(f"  {key}: filename={file.filename}, size={len(file.read())} bytes, type={file.content_type}")
            file.seek(0)  # Reset after reading
        print(f"{'='*50}\n")
        
        # Validate required fields (handle both camelCase and snake_case)
        car_id_value = data.get('carId') or data.get('car_id')
        start_date_value = data.get('startDate') or data.get('start_date')
        end_date_value = data.get('endDate') or data.get('end_date')
        first_name_value = data.get('firstName') or data.get('first_name')
        last_name_value = data.get('lastName') or data.get('last_name')
        phone_value = data.get('phone')
        
        required_fields = {
            'carId': car_id_value,
            'startDate': start_date_value,
            'endDate': end_date_value,
            'firstName': first_name_value,
            'lastName': last_name_value,
            'phone': phone_value
        }
        
        missing_fields = [field for field, value in required_fields.items() if not value]
        
        if missing_fields:
            error_msg = f'Missing required fields: {", ".join(missing_fields)}'
            print(f"✗ ERROR: {error_msg}")
            return jsonify({'error': error_msg}), 400
        
        # Parse and validate dates
        try:
            start_date = datetime.strptime(start_date_value, '%Y-%m-%d').date()
            end_date = datetime.strptime(end_date_value, '%Y-%m-%d').date()
        except ValueError as e:
            error_msg = f'Invalid date format. Expected YYYY-MM-DD'
            print(f"✗ ERROR: {error_msg} - {e}")
            return jsonify({'error': error_msg}), 400
        
        if start_date >= end_date:
            error_msg = f'End date must be after start date'
            print(f"✗ ERROR: {error_msg}")
            return jsonify({'error': error_msg}), 400
        
        if start_date < date.today():
            error_msg = f'Start date cannot be in the past'
            print(f"✗ ERROR: {error_msg}")
            return jsonify({'error': error_msg}), 400
        
        # Validate car exists and is available
        try:
            car_id = int(car_id_value)
        except (ValueError, TypeError) as e:
            error_msg = f'Invalid car ID'
            print(f"✗ ERROR: {error_msg} - {e}")
            return jsonify({'error': error_msg}), 400
        
        car = Car.query.filter_by(id=car_id, available=True).first()
        if not car:
            error_msg = f'Car not found or not available'
            print(f"✗ ERROR: {error_msg}")
            return jsonify({'error': error_msg}), 404
        
        # Check if car is available for the selected dates
        conflicting_bookings = Booking.query.filter(
            Booking.car_id == car_id,
            Booking.status.in_(['pending', 'confirmed']),
            db.or_(
                db.and_(Booking.start_date <= start_date, Booking.end_date >= start_date),
                db.and_(Booking.start_date <= end_date, Booking.end_date >= end_date),
                db.and_(Booking.start_date >= start_date, Booking.end_date <= end_date)
            )
        ).first()
        
        if conflicting_bookings:
            print(f"DEBUG: Car is not available for selected dates. Conflicting booking: {conflicting_bookings.booking_id}")
            return jsonify({'error': 'Car is not available for the selected dates'}), 400
        
        # Calculate amounts
        total_days = (end_date - start_date).days
        total_amount = float(car.price) * total_days
        deposit_amount = total_amount * 0.6  # 60% zalog
        
        # Check if this is admin booking (files are optional)
        is_admin_booking = data.get('is_admin') == 'true' or data.get('is_admin') == True
        
        # Collect uploaded files for Telegram notification (but don't save to disk)
        uploaded_files = {}
        required_files = ['passportFront', 'passportBack', 'paymentReceipt']
        optional_files = ['driverLicense']
        
        # Validate required files exist
        for file_field in required_files:
            if file_field not in request.files:
                if not is_admin_booking:
                    error_msg = f'File {file_field} is required'
                    print(f"✗ ERROR: {error_msg}")
                    return jsonify({'error': error_msg}), 400
                else:
                    uploaded_files[file_field] = None
                    continue
            
            file = request.files[file_field]
            if file.filename == '':
                if not is_admin_booking:
                    error_msg = f'File {file_field} is required'
                    print(f"✗ ERROR: {error_msg}")
                    return jsonify({'error': error_msg}), 400
                else:
                    uploaded_files[file_field] = None
                    continue
            
            # Validate file
            validation_result = validate_file(file, file_field)
            if not validation_result['valid']:
                error_msg = validation_result['error']
                print(f"✗ ERROR: File validation failed for {file_field}: {error_msg}")
                return jsonify({'error': error_msg}), 400
            
            # Store file object for Telegram (don't save to disk)
            uploaded_files[file_field] = file
            print(f"✓ File validated: {file_field}")
        
        # Handle optional files
        for file_field in optional_files:
            if file_field not in request.files:
                uploaded_files[file_field] = None
                continue
            
            file = request.files[file_field]
            if file.filename == '':
                uploaded_files[file_field] = None
                continue
            
            # Validate file
            validation_result = validate_file(file, file_field)
            if not validation_result['valid']:
                error_msg = validation_result['error']
                print(f"⚠ Warning: File validation failed for {file_field}: {error_msg}")
                uploaded_files[file_field] = None
                continue
            
            # Store file object for Telegram (don't save to disk)
            uploaded_files[file_field] = file
            print(f"✓ File validated: {file_field}")
        
        # Generate booking ID
        booking_id = f"BK{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:4].upper()}"
        
        # Create booking (without saving file paths to database)
        booking = Booking(
            booking_id=booking_id,
            car_id=car_id,
            first_name=first_name_value,
            last_name=last_name_value,
            phone=phone_value,
            email=data.get('email', ''),
            start_date=start_date,
            end_date=end_date,
            total_days=total_days,
            total_amount=total_amount,
            deposit_amount=deposit_amount,
            passport_front=None,  # Don't save file paths
            passport_back=None,   # Don't save file paths
            driver_license=None,  # Don't save file paths
            payment_receipt=None  # Don't save file paths
        )
        
        db.session.add(booking)
        db.session.commit()
        
        print(f"✓ Booking created successfully: {booking_id}")
        print(f"{'='*50}\n")
        
        # Send Telegram notification with documents
        try:
            send_telegram_notification(booking, car, uploaded_files)
        except Exception as e:
            print(f"⚠ Warning: Failed to send Telegram notification: {e}")
        
        return jsonify({
            'success': True,
            'booking_id': booking_id,
            'message': 'Booking created successfully'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"✗ EXCEPTION in create_booking: {str(e)}")
        print(f"{'='*50}\n")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<booking_id>', methods=['PUT'])
def update_booking(booking_id):
    """Update booking status"""
    try:
        booking = Booking.query.filter_by(booking_id=booking_id).first_or_404()
        data = request.get_json()
        
        # Update allowed fields
        if 'status' in data:
            old_status = booking.status
            new_status = data['status']
            booking.status = new_status
            
            # Send Telegram notification about status change
            try:
                from utils.telegram import send_booking_status_update
                send_booking_status_update(booking, booking.car, old_status, new_status)
            except Exception as e:
                print(f"Failed to send status update notification: {e}")
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Booking updated successfully'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<booking_id>', methods=['DELETE'])
def delete_booking(booking_id):
    """Delete a booking"""
    try:
        booking = Booking.query.filter_by(booking_id=booking_id).first_or_404()
        
        db.session.delete(booking)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Booking deleted successfully'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/stats', methods=['GET'])
def get_booking_stats():
    """Get booking statistics"""
    try:
        total_bookings = Booking.query.count()
        pending_bookings = Booking.query.filter_by(status='pending').count()
        confirmed_bookings = Booking.query.filter_by(status='confirmed').count()
        completed_bookings = Booking.query.filter_by(status='completed').count()
        cancelled_bookings = Booking.query.filter_by(status='cancelled').count()
        
        return jsonify({
            'total_bookings': total_bookings,
            'pending_bookings': pending_bookings,
            'confirmed_bookings': confirmed_bookings,
            'completed_bookings': completed_bookings,
            'cancelled_bookings': cancelled_bookings,
            'active_bookings': pending_bookings + confirmed_bookings
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500