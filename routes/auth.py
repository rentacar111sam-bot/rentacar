from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, create_access_token
from models import db, AdminUser
from werkzeug.security import check_password_hash
import os

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    """Admin login endpoint"""
    try:
        data = request.get_json()
        
        if not data.get('username') or not data.get('password'):
            return jsonify({'error': 'Username and password required'}), 400
        
        # For simple password check (not using database)
        admin_password = os.getenv('ADMIN_PASSWORD', 'admin123')
        
        if data['username'] == 'admin' and data['password'] == admin_password:
            access_token = create_access_token(identity='admin')
            return jsonify({
                'success': True,
                'access_token': access_token,
                'user': {
                    'username': 'admin',
                    'role': 'admin'
                }
            })
        else:
            return jsonify({'error': 'Invalid credentials'}), 401
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current user info"""
    try:
        current_user = get_jwt_identity()
        return jsonify({
            'username': current_user,
            'role': 'admin'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    """Change admin password"""
    try:
        data = request.get_json()
        current_user = get_jwt_identity()
        
        if current_user != 'admin':
            return jsonify({'error': 'Unauthorized'}), 401
        
        # This is a simple implementation
        # In production, you'd want to update the .env file or database
        return jsonify({
            'success': True,
            'message': 'Password change functionality not implemented'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
