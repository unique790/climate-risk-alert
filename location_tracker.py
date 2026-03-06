import requests
import math

class LocationTracker:
    def __init__(self):
        # Use OpenCellID or similar service for cell tower lookup
        # For demo, we'll simulate cell tower locations
        self.cell_tower_db = {
            'tower_1': {'lat': 40.7128, 'lng': -74.0060, 'range': 5},
            'tower_2': {'lat': 40.7580, 'lng': -73.9855, 'range': 5},
            'tower_3': {'lat': 40.6892, 'lng': -74.0445, 'range': 5},
        }
    
    def triangulate_from_cell_towers(self, cell_towers):
        """
        Triangulate location from multiple cell towers
        cell_towers: list of dict with keys: tower_id, signal_strength
        """
        if not cell_towers or len(cell_towers) < 2:
            return None
        
        # Get tower coordinates
        towers_with_location = []
        for tower in cell_towers:
            if tower['tower_id'] in self.cell_tower_db:
                tower_info = self.cell_tower_db[tower['tower_id']].copy()
                tower_info['signal_strength'] = tower['signal_strength']
                towers_with_location.append(tower_info)
        
        if len(towers_with_location) < 2:
            return None
        
        # Simple centroid triangulation based on signal strength
        # In reality, you'd use more sophisticated algorithms
        total_weight = 0
        weighted_lat = 0
        weighted_lng = 0
        
        for tower in towers_with_location:
            # Convert signal strength to weight (stronger signal = higher weight)
            weight = 1 / (tower['signal_strength'] + 1)  # Simple inverse relationship
            
            weighted_lat += tower['lat'] * weight
            weighted_lng += tower['lng'] * weight
            total_weight += weight
        
        if total_weight > 0:
            return {
                'lat': weighted_lat / total_weight,
                'lng': weighted_lng / total_weight,
                'accuracy': 'medium',
                'method': 'cell_tower_triangulation'
            }
        
        return None
    
    def get_location_from_ip(self, ip_address=None):
        """
        Get approximate location from IP address
        """
        try:
            response = requests.get(f'http://ip-api.com/json/{ip_address if ip_address else ""}')
            if response.status_code == 200:
                data = response.json()
                return {
                    'lat': data['lat'],
                    'lng': data['lon'],
                    'city': data['city'],
                    'country': data['country'],
                    'accuracy': 'low',
                    'method': 'ip_geolocation'
                }
        except:
            pass
        return None
    
    def calculate_distance(self, lat1, lon1, lat2, lon2):
        """
        Calculate distance between two points in kilometers
        """
        R = 6371  # Earth's radius in kilometers
        
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)
        
        a = math.sin(delta_lat/2) * math.sin(delta_lat/2) + \
            math.cos(lat1_rad) * math.cos(lat2_rad) * \
            math.sin(delta_lon/2) * math.sin(delta_lon/2)
        
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        distance = R * c
        
        return distance