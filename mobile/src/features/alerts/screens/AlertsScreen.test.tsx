import { act, fireEvent, screen } from "@testing-library/react-native";
import type { QueryClient } from "@tanstack/react-query";
import type { WeatherAlert, WeatherBundle } from "@nimbus/shared";
import { apiGet } from "../../../services/apiClient";
import { renderWithProviders } from "../../../test/render";
import { AlertsScreen } from "./AlertsScreen";

jest.mock("../../../services/apiClient", () => ({ apiGet: jest.fn() }));

const get = jest.mocked(apiGet);

const wind: WeatherAlert = {
  id: "wind-gust",
  type: "wind",
  title: "Strong wind watch",
  description: "Gusts may make travel difficult.",
  severity: "severe",
  startsAt: "2026-12-22T12:00:00.000Z",
  endsAt: "2026-12-22T14:00:00.000Z",
  source: "OpenWeatherMap"
};

function bundle(alerts: WeatherAlert[], source: "openweathermap" | "sample" = "openweathermap"): WeatherBundle {
  return { alerts, source } as unknown as WeatherBundle;
}

/** A refresh that fails while the earlier answer is still in the cache. */
async function failRefresh(client: QueryClient) {
  get.mockRejectedValue(new Error("down"));
  await act(async () => {
    await client.refetchQueries();
  });
}

beforeEach(() => {
  get.mockReset();
});

describe("AlertsScreen", () => {
  it("says it could not load when the request fails, and gives no all-clear", async () => {
    get.mockRejectedValue(new Error("down"));
    renderWithProviders(<AlertsScreen />);

    expect(await screen.findByText("Could not load the latest alerts")).toBeTruthy();
    expect(screen.queryByText("No active alerts")).toBeNull();
  });

  it("takes back an earlier all-clear when a refresh fails", async () => {
    get.mockResolvedValue(bundle([]));
    const { client } = renderWithProviders(<AlertsScreen />);
    expect(await screen.findByText("No active alerts")).toBeTruthy();

    await failRefresh(client);
    expect(await screen.findByText("Could not load the latest alerts")).toBeTruthy();
    expect(screen.queryByText("No active alerts")).toBeNull();
  });

  it("keeps listing the alerts it already has when a refresh fails", async () => {
    get.mockResolvedValue(bundle([wind]));
    const { client } = renderWithProviders(<AlertsScreen />);
    expect(await screen.findByText("Strong wind watch")).toBeTruthy();
    expect(screen.queryByText("Could not load the latest alerts")).toBeNull();

    await failRefresh(client);
    expect(await screen.findByText("Could not load the latest alerts")).toBeTruthy();
    expect(screen.getByText("Strong wind watch")).toBeTruthy();
  });

  it("says when the alerts come from sample data", async () => {
    get.mockResolvedValue(bundle([wind], "sample"));
    renderWithProviders(<AlertsScreen />);

    expect(await screen.findByText("Strong wind watch")).toBeTruthy();
    expect(screen.getByText("Sample data")).toBeTruthy();
  });

  it("gives no all-clear on sample data, which never has alerts", async () => {
    get.mockResolvedValue(bundle([], "sample"));
    renderWithProviders(<AlertsScreen />);

    expect(await screen.findByText("Could not load the latest alerts")).toBeTruthy();
    expect(screen.getByText("Sample data")).toBeTruthy();
    expect(screen.queryByText("No active alerts")).toBeNull();
  });

  it("asks again from the button", async () => {
    get.mockRejectedValue(new Error("down"));
    renderWithProviders(<AlertsScreen />);
    const again = await screen.findByLabelText("Try again");

    get.mockResolvedValue(bundle([]));
    fireEvent.press(again);
    expect(await screen.findByText("No active alerts")).toBeTruthy();
    expect(screen.queryByText("Could not load the latest alerts")).toBeNull();
  });

  it("gives the all-clear, with no sample label, when live data has no alerts", async () => {
    get.mockResolvedValue(bundle([]));
    renderWithProviders(<AlertsScreen />);

    expect(await screen.findByText("No active alerts")).toBeTruthy();
    expect(screen.queryByText("Sample data")).toBeNull();
  });
});
