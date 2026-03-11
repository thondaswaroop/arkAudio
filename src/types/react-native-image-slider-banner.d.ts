declare module 'react-native-image-slider-banner' {
  import { ComponentType } from 'react';
  import { ViewStyle, ImageStyle, TextStyle, StyleProp } from 'react-native';

  export interface ImageSliderData {
    img: string;
  }

  export interface ImageSliderProps {
    data: ImageSliderData[];
    autoPlay?: boolean;
    closeIconColor?: string;
    caroselImageStyle?: StyleProp<ImageStyle>;
    caroselImageContainerStyle?: StyleProp<ViewStyle>;
    preview?: boolean;
    activeIndicatorStyle?: StyleProp<ViewStyle>;
    inActiveIndicatorStyle?: StyleProp<ViewStyle>;
    indicatorContainerStyle?: StyleProp<ViewStyle>;
    timer?: number;
    onClick?: (item: ImageSliderData, index: number) => void;
    onItemChanged?: (item: ImageSliderData) => void;
    localImg?: boolean;
    showIndicator?: boolean;
    showHeader?: boolean;
    headerStyle?: StyleProp<ViewStyle>;
    headerLeftComponent?: React.ReactNode;
    headerRightComponent?: React.ReactNode;
    headerCenterComponent?: React.ReactNode;
  }

  export const ImageSlider: ComponentType<ImageSliderProps>;
}
