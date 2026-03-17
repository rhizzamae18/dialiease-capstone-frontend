import React, { useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  Dimensions,
  StyleSheet,
} from "react-native";
import Colors from "../../constants/Colors";

const { width } = Dimensions.get("window");

const ImageSlider = ({ images }) => {
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleScroll = (event) => {
    const slide = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(slide);
  };

  return (
    <View>
      <View style={styles.container}>
        <Text style={styles.title}>Hand Hygiene</Text>
        <Text style={styles.subtitle}>
          Note: Proper hand washing can help prevent infections
        </Text>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          ref={scrollRef}
          scrollEventThrottle={16}
        >
          {images.map((img, index) => (
            <Image
              key={index}
              source={img}
              style={styles.image}
              resizeMode="cover"
            />
          ))}
        </ScrollView>

        <View style={styles.pagination}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, currentIndex === index && styles.activeDot]}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: width * 0.65, // adjusted to fit the title and image
    marginTop: 5,
  },
  title: {
    fontSize: 12,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    marginBottom: -3,
    marginLeft: 20,
  },
  subtitle: {
    fontSize: 10,
    fontFamily: "poppins-med",
    color: Colors.GREEN,
    marginBottom: 2,
    marginLeft: 20,
  },
  image: {
    width: width,
    height: width * 0.55,
  },
  pagination: {
    position: "absolute",
    bottom: -13,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
  },
  dot: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: Colors.GRAY,
    margin: 4,
  },
  activeDot: {
    backgroundColor: Colors.GREEN,
  },
});

export default ImageSlider;
