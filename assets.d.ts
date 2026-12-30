// A picture that ships inside the app, like Google's logo.
declare module '*.png' {
  const picture: import('react-native').ImageRequireSource;
  export default picture;
}
