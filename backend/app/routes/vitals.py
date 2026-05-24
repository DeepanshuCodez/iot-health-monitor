from flask import Blueprint, request, jsonify
from ..services.vitals_service import VitalsService
from datetime import datetime

vitals_bp = Blueprint('vitals', __name__)
vitals_service = VitalsService()

@vitals_bp.route('/api/vitals', methods=['POST'])
def add_vitals():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['heartRate', 'spo2']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        # Add timestamp
        data['timestamp'] = datetime.utcnow()

        # Save to database
        result = vitals_service.add_vitals(data)
        
        return jsonify({
            'message': 'Vitals added successfully',
            'data': result
        }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@vitals_bp.route('/api/vitals', methods=['GET'])
def get_vitals():
    try:
        vitals = vitals_service.get_all_vitals()
        return jsonify(vitals), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@vitals_bp.route('/api/vitals/latest', methods=['GET'])
def get_latest_vitals():
    try:
        latest_vitals = vitals_service.get_latest_vitals()
        return jsonify(latest_vitals), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500 