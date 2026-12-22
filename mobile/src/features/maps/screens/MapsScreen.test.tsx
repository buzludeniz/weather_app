import { screen, waitFor } from "@testing-library/react-native";
import { apiGet } from "../../../services/apiClient";
import { renderWithProviders } from "../../../test/render";
import { MapsScreen } from "./MapsScreen";

jest.mock("../../../services/apiClient", () => ({ apiGet: jest.fn() }));
// The drawing itself needs the gesture and animation native modules.
jest.mock("./InteractiveWeatherMap", () => ({ InteractiveWeatherMap: () => null }));

describe("MapsScreen", () => {
  it("says its drawing is not weather data", async () => {
    jest.mocked(apiGet).mockResolvedValue([]);
    renderWithProviders(<MapsScreen />);
    await waitFor(() => expect(screen.queryByText("Loading map layers")).toBeNull());

    expect(screen.getByText(/not weather data/)).toBeTruthy();
    expect(screen.queryByText(/radar/i)).toBeNull();
  });
});
