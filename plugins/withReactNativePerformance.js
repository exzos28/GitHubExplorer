const { withMainApplication, withAppDelegate } = require('@expo/config-plugins');

const ANDROID_IMPORT = 'import com.shopify.reactnativeperformance.ReactNativePerformance';
const ANDROID_CALL = 'ReactNativePerformance.onAppStarted()';

const IOS_IMPORT = 'import ReactNativePerformance';
const IOS_CALL = 'ReactNativePerformance.onAppStarted()';

function withAndroidStartupMark(config) {
  return withMainApplication(config, (config) => {
    let { contents } = config.modResults;

    if (!contents.includes(ANDROID_IMPORT)) {
      contents = contents.replace(
        /^(import android\.app\.Application)/m,
        `${ANDROID_IMPORT}\n$1`,
      );
    }

    if (!contents.includes(ANDROID_CALL)) {
      contents = contents.replace(
        /override fun onCreate\(\) \{\n/,
        `override fun onCreate() {\n    ${ANDROID_CALL}\n`,
      );
    }

    config.modResults.contents = contents;
    return config;
  });
}

function withIosStartupMark(config) {
  return withAppDelegate(config, (config) => {
    let { contents } = config.modResults;

    if (!contents.includes(IOS_IMPORT)) {
      contents = contents.replace(/^(internal import Expo)/m, `${IOS_IMPORT}\n$1`);
    }

    if (!contents.includes(IOS_CALL)) {
      contents = contents.replace(
        /didFinishLaunchingWithOptions launchOptions: \[UIApplication\.LaunchOptionsKey: Any\]\? = nil\n {2}\) -> Bool \{\n/,
        (match) => `${match}    ${IOS_CALL}\n`,
      );
    }

    config.modResults.contents = contents;
    return config;
  });
}

module.exports = function withReactNativePerformance(config) {
  config = withAndroidStartupMark(config);
  config = withIosStartupMark(config);
  return config;
};
