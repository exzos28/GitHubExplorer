import { useRef } from 'react';
import { TextInput } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export type SearchInputProps = {
  value: string;
  onChangeText: (value: string) => void;
};

export function SearchInput({ value, onChangeText }: SearchInputProps) {
  const inputRef = useRef<TextInput>(null);

  return (
    <TextInput
      ref={inputRef}
      testID="search-input"
      style={styles.input}
      placeholder="Search repositories..."
      value={value}
      onChangeText={onChangeText}
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="search"
      onSubmitEditing={() => inputRef.current?.blur()}
    />
  );
}

const styles = StyleSheet.create((theme) => ({
  input: {
    margin: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
}));
