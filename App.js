import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, ActivityIndicator, TouchableOpacity, ScrollView, Slider, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';

const { width } = Dimensions.get('window');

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
    const [cloudOpacity, setCloudOpacity] = useState(0.5);
    const mapRef = useRef(null);

    useEffect(() => {
        fetchWeatherForAllCities();
    }, []);

    const fetchWeatherForAllCities = async () => {
        try {
            const promises = cities.map(city =>
                axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&hourly=temperature_2m,precipitation,cloudcover,pressure_msl,windspeed_10m,winddirection_10m&timezone=Europe/Moscow`)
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
                    windDir: current.winddirection || 0,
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

    const getTempColor = (temp) => {
        if (temp <= -10) return '#00BFFF';
        if (temp < 0) return '#1E90FF';
        if (temp < 10) return '#90EE90';
        if (temp < 20) return '#FFD700';
        if (temp < 30) return '#FF8C00';
        return '#FF4500';
    };

    const getPressureColor = (pressure) => {
        if (pressure < 1000) return '#FF0000';
        if (pressure < 1010) return '#FF6666';
        if (pressure < 1020) return '#66FF66';
        if (pressure < 1030) return '#0066CC';
        return '#0000FF';
    };

    const getWindArrow = (deg) => {
        const directions = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
        const index = Math.round(deg / 45) % 8;
        return directions[index];
    };

    const getLayerValue = (cityData, layer) => {
        if (!cityData) return '...';
        switch (layer) {
            case 'temperature': return `${cityData.temp}°C`;
            case 'precipitation': return `${cityData.precipitation} мм`;
            case 'wind': return `${cityData.wind} м/с ${getWindArrow(cityData.windDir)}`;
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
            case 'wind': return `Ветер: ${cityData.wind} м/с, направление ${cityData.windDir}° ${getWindArrow(cityData.windDir)}`;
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
        const lats = cities.map(c => c.lat);
        const lons = cities.map(c => c.lon);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLon = Math.min(...lons);
        const maxLon = Math.max(...lons);
        mapRef.current?.animateToRegion({
            latitude: (minLat + maxLat) / 2,
            longitude: (minLon + maxLon) / 2,
            latitudeDelta: maxLat - minLat + 2,
            longitudeDelta: maxLon - minLon + 2,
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
                {cities.map(city => {
                    const cityData = weatherData[city.name];
                    const tempColor = getTempColor(cityData?.temp);
                    return (
                        <Marker
                            key={city.name}
                            coordinate={{ latitude: city.lat, longitude: city.lon }}
                            title={city.name}
                            description={getLayerDescription(cityData, activeLayer)}
                        >
                            <View style={[styles.markerContainer, { backgroundColor: tempColor + 'CC' }]}>
                                <Text style={styles.markerIcon}>
                                    {cityData ? getWeatherIcon(cityData.weathercode) : '🌡️'}
                                </Text>
                                {activeLayer === 'temperature' && cityData && (
                                    <Text style={styles.markerValue}>{Math.round(cityData.temp)}°</Text>
                                )}
                                {activeLayer === 'wind' && cityData && (
                                    <Text style={styles.markerValue}>{getWindArrow(cityData.windDir)}</Text>
                                )}
                                {activeLayer === 'pressure' && cityData && (
                                    <View style={[styles.pressureDot, { backgroundColor: getPressureColor(cityData.pressure) }]} />
                                )}
                            </View>
                        </Marker>
                    );
                })}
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
                            {layer === 'temperature' ? '🌡️ Темп' : ''}
                            {layer === 'precipitation' ? '🌧️ Осадки' : ''}
                            {layer === 'wind' ? '💨 Ветер' : ''}
                            {layer === 'cloudcover' ? '☁️ Облачность' : ''}
                            {layer === 'pressure' ? '📊 Давление' : ''}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {activeLayer === 'cloudcover' && (
                <View style={styles.sliderContainer}>
                    <Text style={styles.sliderLabel}>Прозрачность облачности</Text>
                    <Slider
                        style={styles.slider}
                        minimumValue={0}
                        maximumValue={1}
                        value={cloudOpacity}
                        onValueChange={setCloudOpacity}
                        minimumTrackTintColor="#1E90FF"
                        maximumTrackTintColor="#ddd"
                    />
                    <Text style={styles.sliderValue}>{(cloudOpacity * 100).toFixed(0)}%</Text>
                </View>
            )}

            <View style={styles.infoPanel}>
                <Text style={styles.infoText}>
                    Слой: {activeLayer === 'temperature' ? 'Температура (цвет маркера)' :
                        activeLayer === 'precipitation' ? 'Осадки (мм)' :
                            activeLayer === 'wind' ? 'Ветер (скорость + стрелка)' :
                                activeLayer === 'cloudcover' ? `Облачность (прозрачность ${(cloudOpacity * 100).toFixed(0)}%)` :
                                    'Давление (цветовая точка)'}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },
    loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    buttonRow: {
        position: 'absolute', top: 40, left: 10, right: 10,
        flexDirection: 'row', justifyContent: 'space-between',
    },
    button: { backgroundColor: 'rgba(0,0,0,0.7)', padding: 10, borderRadius: 8, marginHorizontal: 5 },
    buttonText: { color: 'white', fontWeight: 'bold' },
    layerPanel: {
        position: 'absolute', bottom: 100, left: 10, right: 10,
        maxHeight: 50, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 8,
        paddingHorizontal: 5,
    },
    layerButton: { paddingHorizontal: 15, paddingVertical: 10, marginHorizontal: 5, borderRadius: 20, backgroundColor: '#ddd' },
    activeLayer: { backgroundColor: '#2196F3' },
    layerText: { fontWeight: 'bold' },
    infoPanel: {
        position: 'absolute', bottom: 20, left: 10, right: 10,
        backgroundColor: 'rgba(0,0,0,0.7)', padding: 8, borderRadius: 8, alignItems: 'center',
    },
    infoText: { color: 'white', fontSize: 12 },
    markerContainer: {
        alignItems: 'center', justifyContent: 'center',
        borderRadius: 30, padding: 5, minWidth: 50,
        borderWidth: 1, borderColor: 'white',
    },
    markerIcon: { fontSize: 24, textAlign: 'center' },
    markerValue: { fontSize: 12, fontWeight: 'bold', color: 'black', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 10, paddingHorizontal: 4 },
    pressureDot: { width: 12, height: 12, borderRadius: 6, marginTop: 2 },
    sliderContainer: {
        position: 'absolute', bottom: 180, left: 20, right: 20,
        backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: 10, padding: 12,
        alignItems: 'center',
    },
    sliderLabel: { color: 'white', marginBottom: 5 },
    slider: { width: width - 80, height: 40 },
    sliderValue: { color: 'white', marginTop: 5 },
});