import { focusManager } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react-native";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { useRefetchOnReturn } from "./useRefetchOnReturn";

it("tells React Query when the app leaves the front and comes back", () => {
  const remove = jest.fn();
  let change: (state: AppStateStatus) => void = () => undefined;
  jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
    change = listener;
    return { remove } as unknown as NativeEventSubscription;
  });

  const { unmount } = renderHook(() => useRefetchOnReturn());
  change("background");
  expect(focusManager.isFocused()).toBe(false);
  change("active");
  expect(focusManager.isFocused()).toBe(true);

  unmount();
  expect(remove).toHaveBeenCalledTimes(1);
});
