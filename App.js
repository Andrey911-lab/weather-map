import React from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

export default function App() {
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
                <Marker coordinate={{ latitude: 55.751244, longitude: 37.618423 }} title="Москва" />
                <Marker coordinate={{ latitude: 59.93428, longitude: 30.3351 }} title="Санкт-Петербург" />
                <Marker coordinate={{ latitude: 56.8389, longitude: 60.6057 }} title="Екатеринбург" />
                <Marker coordinate={{ latitude: 55.8304, longitude: 49.0661 }} title="Казань" />
                <Marker coordinate={{ latitude: 53.1959, longitude: 50.1002 }} title="Самара" />
                <Marker coordinate={{ latitude: 54.7348, longitude: 55.9579 }} title="Уфа" />
                <Marker coordinate={{ latitude: 56.3287, longitude: 44.002 }} title="Нижний Новгород" />
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    map: {
        flex: 1,
    },
});