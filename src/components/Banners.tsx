import React from 'react';
import { View, Linking } from 'react-native';
import { ImageSlider } from 'react-native-image-slider-banner';

type BannerItem = { id: string; img: string; url: string };

const Banners = ({ data }: { data: BannerItem[] }) => {
  const onBannerClick = (item: BannerItem) => {
    if (item.url) {
      Linking.openURL(item.url).catch(err => console.error('Failed to open URL:', err));
    }
  };

  // Filter out any invalid image URLs
  const validData = data.filter(d => d.img && d.img.length > 0);

  if (validData.length === 0) {
    return null;
  }

  return (
    <View style={{ marginTop: 20, marginHorizontal: 15 }}>
      <ImageSlider
        data={validData.map(d => ({ 
          img: d.img as any
        }))}
        onClick={(_, index) => onBannerClick(validData[index])}
        autoPlay
        timer={3000}
        caroselImageStyle={{ borderRadius: 10, height: 180 }}
        preview={false}
        showIndicator
        indicatorContainerStyle={{ bottom: 10 }}
      />
    </View>
  );
};

export default Banners;
