import { useState, useEffect } from "react";
import Purchases, { CustomerInfo } from "react-native-purchases";

export function useSubscription() {
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    checkSubscription();

    // Listen for subscription changes
    const listener = Purchases.addCustomerInfoUpdateListener(
      (info: CustomerInfo) => {
        setIsSubscribed(
          typeof info.entitlements.active["pro"] !== "undefined",
        );
      },
    );

    return () => {
      listener.remove();
    };
  }, []);

  const checkSubscription = async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      setIsSubscribed(
        typeof customerInfo.entitlements.active["pro"] !== "undefined",
      );
    } catch (e) {
      console.error("Error checking subscription:", e);
      setIsSubscribed(false);
    } finally {
      setIsLoading(false);
    }
  };

  return { isSubscribed, isLoading };
}
