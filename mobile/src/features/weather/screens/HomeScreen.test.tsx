import { act, screen } from "@testing-library/react-native";
import type { WeatherBundle } from "@nimbus/shared";
import { apiGet } from "../../../services/apiClient";
import { defaultLocation } from "../../../state/locationStore";
import { renderWithProviders } from "../../../test/render";
import { HomeScreen } from "./HomeScreen";

jest.mock("@react-navigation/native", () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));
jest.mock("../../../services/apiClient", () => ({ apiGet: jest.fn() }));
jest.mock("../../../services/locationService", () => ({ getDeviceLocation: jest.fn() }));

const get = jest.mocked(apiGet);

const live: WeatherBundle = {
  location: defaultLocation,
  current: {
    observedAt: "2026-12-22T12:00:00.000Z",
    temperature: 11,
    feelsLike: 9,
    condition: "cloudy",
    conditionText: "Cloudy",
    humidity: 60,
    pressure: null,
    visibility: null,
    uvIndex: null,
    dewPoint: null,
    windSpeed: null,
    windDirection: null,
    windGust: null,
    cloudCoverage: null
  },
  hourly: [],
  daily: [],
  astronomy: {
    sunrise: null,
    sunset: null,
    moonrise: null,
    moonset: null,
    moonPhase: "full",
    moonIllumination: 1,
    polarDay: false,
    goldenHourMorning: null,
    goldenHourEvening: null,
    blueHourMorning: null,
    blueHourEvening: null
  },
  alerts: [],
  insights: [],
  mapLayers: [],
  source: "openweathermap",
  generatedAt: "2026-12-22T12:00:00.000Z"
};

beforeEach(() => {
  get.mockReset();
});

describe("HomeScreen", () => {
  it("says when the forecast is sample data", async () => {
    get.mockResolvedValue({ ...live, source: "sample" });
    renderWithProviders(<HomeScreen />);

    expect(await screen.findByText("11 C")).toBeTruthy();
    expect(screen.getByText("Sample data")).toBeTruthy();
  });

  it("says when a refresh failed and the numbers are older", async () => {
    get.mockResolvedValue(live);
    const { client } = renderWithProviders(<HomeScreen />);
    expect(await screen.findByText("11 C")).toBeTruthy();
    expect(screen.queryByText("Could not refresh")).toBeNull();

    get.mockRejectedValue(new Error("down"));
    await act(async () => {
      await client.refetchQueries();
    });
    expect(await screen.findByText("Could not refresh")).toBeTruthy();
    expect(screen.getByText("11 C")).toBeTruthy();
  });

  it("shows no sample label on a live forecast", async () => {
    get.mockResolvedValue(live);
    renderWithProviders(<HomeScreen />);

    expect(await screen.findByText("11 C")).toBeTruthy();
    expect(screen.queryByText("Sample data")).toBeNull();
  });
});
