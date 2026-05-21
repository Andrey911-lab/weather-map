import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';

const cities = [
    { name: 'Москва', lat: 55.751244, lon: 37.618423 },
    { name: 'Санкт-Петербург', lat: 59.93428, lon: 30.3351 },
    { name: 'Екатеринбург', lat: 56.8389, lon: 60.6057 },
    { name: 'Казань', lat: 55.8304, lon: 49.0661 },
    { name: 'Самара', lat: 53.1959, lon: 50.1002 },
    { name: 'Уфа', lat: 54.7348, lon: 55.9579 },
    { name: 'Нижний Новгород', lat: 56.3287, lon: 44.002 },
];

export default function App() {
    const [weatherData, setWeatherData] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWeatherForAllCities();
    }, []);

    const fetchWeatherForAllCities = async () => {
        try {
            const promises = cities.map(city =>
                axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&timezone=Europe/Moscow`)
            );
            const responses = await Promise.all(promises);
            const data = {};
            responses.forEach((response, index) => {
                const cityName = cities[index].name;
                const current = response.data.current_weather;
                data[cityName] = {
                    temp: current.temperature,
                    wind: current.windspeed,
                    weathercode: current.weathercode,
                };
            });
            setWeatherData(data);
            setLoading(false);
        } catch (error) {
            console.error('Ошибка загрузки погоды:', error);
            setLoading(false);
        }
    };

    const getWeatherIcon = (code) => {
        if (code === 0) return '☀️';
        if (code === 1 || code === 2) return '⛅';
        if (code === 3) return '☁️';
        if (code >= 45 && code <= 48) return '🌫️';
        if ((code >= 51 && code <= 55) || (code >= 56 && code <= 57)) return '🌧️';
        if ((code >= 61 && code <= 65) || (code >= 66 && code <= 67)) return '🌧️';
        if (code >= 71 && code <= 77) return '❄️';
        if (code >= 80 && code <= 82) return '🌧️';
        if (code >= 95 && code <= 99) return '⛈️';
        return '🌡️';
    };

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: 55.751244,
                    longitude: 37.618423,
                    latitudeDelta: 10,
                    longitudeDelta: 10,
                }}
            >
                {cities.map(city => (
                    <Marker
                        key={city.name}
                        coordinate={{ latitude: city.lat, longitude: city.lon }}
                        title={city.name}
                        description={
                            weatherData[city.name]
                                ? `${weatherData[city.name].temp}°C, ветер ${weatherData[city.name].wind} м/с`
                                : 'Нет данных'
                        }
                    >
                        <Text style={styles.markerText}>
                            {weatherData[city.name] ? getWeatherIcon(weatherData[city.name].weathercode) : '🌡️'}
                        </Text>
                    </Marker>
                ))}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    markerText: {
        fontSize: 30,
        textAlign: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderRadius: 20,
        padding: 5,
        overflow: 'hidden',
    },
});