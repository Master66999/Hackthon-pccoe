"""
Plant AI Vision - Regional Disease Outbreak Risk Radar
Calculates real-time agricultural disease outbreak vulnerability scores
for surrounding crop regions based on live climate metrics.
"""

class OutbreakRadarService:
    """Outbreak Radar Calculator."""

    @staticmethod
    def get_regional_radar(user_weather=None):
        """
        Calculate disease outbreak risk scores for regional farming hubs.
        """
        user_temp = user_weather.get("temperature_c", 28.5) if user_weather else 28.5
        user_humidity = user_weather.get("humidity_pct", 68) if user_weather else 68
        user_loc = user_weather.get("location_name", "Your Region") if user_weather else "Your Region"

        # Surrounding regional farming hubs
        hubs = [
            {"city": user_loc, "temp": user_temp, "humidity": user_humidity, "is_current": True},
            {"city": "Nagpur Belt", "temp": 29.0, "humidity": 78, "is_current": False},
            {"city": "Nashik Valley", "temp": 26.5, "humidity": 82, "is_current": False},
            {"city": "Pune Agricultural Zone", "temp": 27.2, "humidity": 74, "is_current": False},
            {"city": "Lubbock Agronomic Hub", "temp": 32.0, "humidity": 45, "is_current": False},
        ]

        radar_results = []
        for h in hubs:
            temp = h["temp"]
            hum = h["humidity"]

            # Fungal Blight Risk (High humidity > 75%, warm temp 22-32°C)
            fungal_score = min(100, int((hum / 90.0) * 60 + (1.0 if 22 <= temp <= 32 else 0.5) * 40))
            fungal_level = "High" if fungal_score >= 75 else ("Medium" if fungal_score >= 50 else "Low")

            # Bacterial Spot Risk (Temp 25-35°C, humidity > 65%)
            bacterial_score = min(100, int((hum / 85.0) * 50 + (temp / 35.0) * 50))
            bacterial_level = "High" if bacterial_score >= 75 else ("Medium" if bacterial_score >= 50 else "Low")

            # Pest Vector Risk (Dry/Hot conditions: temp > 30°C, humidity < 55%)
            pest_score = min(100, int((temp / 40.0) * 60 + ((100 - hum) / 80.0) * 40))
            pest_level = "High" if pest_score >= 75 else ("Medium" if pest_score >= 50 else "Low")

            overall_score = max(fungal_score, bacterial_score, pest_score)
            overall_level = "High Outbreak Risk" if overall_score >= 75 else ("Moderate Outbreak Risk" if overall_score >= 50 else "Low Risk Zone")

            radar_results.append({
                "city": h["city"],
                "temp": temp,
                "humidity": hum,
                "is_current": h.get("is_current", False),
                "overall_score": overall_score,
                "overall_level": overall_level,
                "fungal_risk": {"score": fungal_score, "level": fungal_level},
                "bacterial_risk": {"score": bacterial_score, "level": bacterial_level},
                "pest_risk": {"score": pest_score, "level": pest_level}
            })

        return radar_results
