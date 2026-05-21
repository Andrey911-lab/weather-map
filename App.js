import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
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
    const [activeLayer, setActiveLayer] = useState('temperature');
    const mapRef = useRef(null);

    useEffect(() => {
        fetchWeatherForAllCities();
    }, []);

    const fetchWeatherForAllCities = async () => {
        try {
            const promises = cities.map(city =>
                axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&hourly=temperature_2m,precipitation,cloudcover,pressure_msl,windspeed_10m&timezone=Europe/Moscow`)
            );
            const responses = await Promise.all(promises);
            const data = {};
            responses.forEach((response, index) => {
                const cityName = cities[index].name;
                const current = response.data.current_weather;
                const hourly = response.data.hourly;
                data[cityName] = {
                    temp: current.temperature,
                    wind: current.windspeed,
                    weathercode: current.weathercode,
                    precipitation: hourly.precipitation[0] || 0,
                    cloudcover: hourly.cloudcover[0] || 0,
                    pressure: hourly.pressure_msl[0] || 0,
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

    const getLayerValue = (cityData, layer) => {
        if (!cityData) return '...';
        switch (layer) {
            case 'temperature': return `${cityData.temp}°C`;
            case 'precipitation': return `${cityData.precipitation} мм`;
            case 'wind': return `${cityData.wind} м/с`;
            case 'cloudcover': return `${cityData.cloudcover}%`;
            case 'pressure': return `${cityData.pressure} гПа`;
            default: return '';
        }
    };

    const getLayerDescription = (cityData, layer) => {
        if (!cityData) return 'Нет данных';
        switch (layer) {
            case 'temperature': return `Температура: ${cityData.temp}°C`;
            case 'precipitation': return `Осадки: ${cityData.precipitation} мм`;
            case 'wind': return `Ветер: ${cityData.wind} м/с`;
            case 'cloudcover': return `Облачность: ${cityData.cloudcover}%`;
            case 'pressure': return `Давление: ${cityData.pressure} гПа`;
            default: return '';
        }
    };

    const centerMap = () => {
        mapRef.current?.animateToRegion({
            latitude: 55.751244,
            longitude: 37.618423,
            latitudeDelta: 10,
            longitudeDelta: 10,
        }, 1000);
    };

    const showAllMarkers = () => {
        const latitudes = cities.map(c => c.lat);
        const longitudes = cities.map(c => c.lon);
        const minLat = Math.min(...latitudes);
        const maxLat = Math.max(...latitudes);
        const minLon = Math.min(...longitudes);
        const maxLon = Math.max(...longitudes);
        const deltaLat = maxLat - minLat + 2;
        const deltaLon = maxLon - minLon + 2;
        mapRef.current?.animateToRegion({
            latitude: (minLat + maxLat) / 2,
            longitude: (minLon + maxLon) / 2,
            latitudeDelta: deltaLat,
            longitudeDelta: deltaLon,
        }, 1000);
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
                ref={mapRef}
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
                        description={getLayerDescription(weatherData[city.name], activeLayer)}
                    >
                        <Text style={styles.markerText}>
                            {weatherData[city.name] ? getWeatherIcon(weatherData[city.name].weathercode) : '🌡️'}
                        </Text>
                    </Marker>
                ))}
            </MapView>

            <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.button} onPress={centerMap}>
                    <Text style={styles.buttonText}>Вернуться к центру</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.button} onPress={showAllMarkers}>
                    <Text style={styles.buttonText}>Показать все маркеры</Text>
                </TouchableOpacity>
            </View>

            <ScrollView horizontal style={styles.layerPanel} showsHorizontalScrollIndicator={false}>
                {['temperature', 'precipitation', 'wind', 'cloudcover', 'pressure'].map(layer => (
                    <TouchableOpacity
                        key={layer}
                        style={[styles.layerButton, activeLayer === layer && styles.activeLayer]}
                        onPress={() => setActiveLayer(layer)}
                    >
                        <Text style={styles.layerText}>
                            {layer === 'temperature' ? 'Температура' :
                                layer === 'precipitation' ? 'Осадки' :
                                    layer === 'wind' ? 'Ветер' :
                                        layer === 'cloudcover' ? 'Облачность' : 'Давление'}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View style={styles.infoPanel}>
                <Text style={styles.infoText}>
                    Слой: {activeLayer === 'temperature' ? 'Температура' :
                        activeLayer === 'precipitation' ? 'Осадки' :
                            activeLayer === 'wind' ? 'Ветер' :
                                activeLayer === 'cloudcover' ? 'Облачность' : 'Давление'}
                </Text>
            </View>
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
    buttonRow: {
        position: 'absolute',
        top: 40,
        left: 10,
        right: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    button: {
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 10,
        borderRadius: 8,
        marginHorizontal: 5,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    layerPanel: {
        position: 'absolute',
        bottom: 80,
        left: 10,
        right: 10,
        maxHeight: 50,
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: 8,
        paddingHorizontal: 5,
    },
    layerButton: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        marginHorizontal: 5,
        borderRadius: 20,
        backgroundColor: '#ddd',
    },
    activeLayer: {
        backgroundColor: '#2196F3',
    },
    layerText: {
        fontWeight: 'bold',
    },
    infoPanel: {
        position: 'absolute',
        bottom: 20,
        left: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 8,
        borderRadius: 8,
        alignItems: 'center',
    },
    infoText: {
        color: 'white',
        fontSize: 14,
    },
});