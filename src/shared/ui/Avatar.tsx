import { Image } from 'expo-image';
import { StyleSheet } from 'react-native-unistyles';

export type AvatarProps = {
  uri: string;
  size?: number;
};

export function Avatar({ uri, size = 48 }: AvatarProps) {
  return (
    <Image
      source={{ uri }}
      style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      contentFit="cover"
      transition={150}
    />
  );
}

const styles = StyleSheet.create((theme) => ({
  image: {
    backgroundColor: theme.colors.surface,
  },
}));
