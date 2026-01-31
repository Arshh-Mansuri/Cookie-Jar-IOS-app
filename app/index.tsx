// import { View, Text, StyleSheet } from "react-native";
// import { colors, fonts, fontSize } from "../constants/theme";

// export default function Home() {
//   return (
//     <View style={styles.container}>
//       <Text style={styles.text}>Cookie Jar 🍪</Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: colors.background,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   text: {
//     color: colors.text,
//     fontSize: fontSize.h1,
//     fontFamily: fonts.semiBold,
//   },
// });

//Redirects

import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/onboarding" />;
}
