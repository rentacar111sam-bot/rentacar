from flask import Blueprint, request, jsonify
from models import Category, db

categories_bp = Blueprint('categories', __name__)

@categories_bp.route('', methods=['GET'])
def get_categories():
    """Get all categories"""
    try:
        categories = Category.query.order_by(Category.name).all()
        result = [cat.to_dict() for cat in categories]
        return jsonify(result), 200
    except Exception as e:
        import traceback
        print(f"Error in get_categories: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@categories_bp.route('/<int:category_id>', methods=['GET'])
def get_category(category_id):
    """Get a single category"""
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({'error': 'Kategoriya topilmadi'}), 404
        return jsonify(category.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@categories_bp.route('', methods=['POST'])
def create_category():
    """Create a new category"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('name') or not data.get('slug'):
            return jsonify({'error': 'Nomi va slug majburiy'}), 400
        
        # Check if slug already exists
        existing = Category.query.filter_by(slug=data['slug']).first()
        if existing:
            return jsonify({'error': 'Bu slug allaqachon mavjud'}), 400
        
        category = Category(
            name=data['name'],
            slug=data['slug'],
            description=data.get('description', ''),
            image=data.get('image', '')
        )
        
        db.session.add(category)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'category_id': category.id,
            'message': 'Kategoriya yaratildi'
        }), 201
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error in create_category: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@categories_bp.route('/<int:category_id>', methods=['PUT'])
def update_category(category_id):
    """Update a category"""
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({'error': 'Kategoriya topilmadi'}), 404
        
        data = request.get_json()
        
        # Check if new slug already exists
        if 'slug' in data and data['slug'] != category.slug:
            existing = Category.query.filter_by(slug=data['slug']).first()
            if existing:
                return jsonify({'error': 'Bu slug allaqachon mavjud'}), 400
        
        allowed_fields = ['name', 'slug', 'description', 'image']
        for field in allowed_fields:
            if field in data:
                setattr(category, field, data[field])
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Kategoriya tahrirlandi'
        }), 200
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error in update_category: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@categories_bp.route('/<int:category_id>', methods=['DELETE'])
def delete_category(category_id):
    """Delete a category"""
    try:
        category = Category.query.get(category_id)
        if not category:
            return jsonify({'error': 'Kategoriya topilmadi'}), 404
        
        # Check if category has cars
        from models import Car
        cars_count = Car.query.filter_by(category=category.slug).count()
        if cars_count > 0:
            return jsonify({'error': f'Bu kategoriyada {cars_count} ta mashina bor, o\'chirib bo\'lmaydi'}), 400
        
        db.session.delete(category)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Kategoriya o\'chirildi'
        }), 200
    except Exception as e:
        db.session.rollback()
        import traceback
        print(f"Error in delete_category: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500
