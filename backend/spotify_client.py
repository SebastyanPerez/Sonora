import requests
import base64
import os
from dotenv import load_dotenv

load_dotenv()

class SpotifyClient:
    def __init__(self):
        self.client_id = os.getenv('SPOTIFY_CLIENT_ID')
        self.client_secret = os.getenv('SPOTIFY_CLIENT_SECRET')
        self.access_token = None

    def get_token(self):
        auth_string = f"{self.client_id}:{self.client_secret}"
        auth_base64 = base64.b64encode(auth_string.encode('utf-8')).decode('utf-8')

        url = "https://accounts.spotify.com/api/token"
        headers = {
            "Authorization": f"Basic {auth_base64}",
            "Content-Type": "application/x-www-form-urlencoded"
        }
        data = {"grant_type": "client_credentials"}
        
        response = requests.post(url, headers=headers, data=data)
        if response.status_code == 200:
            self.access_token = response.json()['access_token']
        return self.access_token

    def search(self, query, type='track', limit=10):
        if not self.access_token:
            self.get_token()
        
        url = "https://api.spotify.com/v1/search"
        headers = {"Authorization": f"Bearer {self.access_token}"}
        # Añadimos 'market' para intentar obtener más previews disponibles
        params = {"q": query, "type": type, "limit": limit, "market": "ES"} 
        
        response = requests.get(url, headers=headers, params=params)
        return response.json()

    def get_recommendations(self, seed_genres=None, limit=20, market='ES'):
        if not self.access_token:
            self.get_token()
            
        url = "https://api.spotify.com/v1/recommendations"
        headers = {"Authorization": f"Bearer {self.access_token}"}
        params = {
            "limit": limit,
            "market": market
        }
        
        if seed_genres:
            params["seed_genres"] = seed_genres
            
        response = requests.get(url, headers=headers, params=params)
        return response.json()

    def get_new_releases(self, limit=10, country='ES'):
        if not self.access_token:
            self.get_token()
            
        url = "https://api.spotify.com/v1/browse/new-releases"
        headers = {"Authorization": f"Bearer {self.access_token}"}
        params = {"limit": limit, "country": country}
        
        response = requests.get(url, headers=headers, params=params)
        return response.json()

spotify_client = SpotifyClient()
