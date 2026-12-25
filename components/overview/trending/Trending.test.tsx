import { render, screen } from '@testing-library/react';
import Trending from './Trending';

// Setup fetch mock
const fetchMock = jest.fn();
globalThis.fetch = fetchMock;

describe('Trending Component', () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('should render correctly', async () => {
    // Mock the first fetch call to Steam Charts API
    const mockMostPlayedGames = {
      response: {
        ranks: [
          { appid: 570, rank: 1, peak_in_game: 500000, last_week_rank: 1 },
          { appid: 730, rank: 2, peak_in_game: 400000, last_week_rank: 2 },
        ],
      },
    };

    // Store data for all ranked games comes from one batched GetItems call
    const storeItem = (id: number, name: string) => ({
      success: 1,
      id,
      name,
      is_free: true,
      platforms: { windows: true, mac: true, steamos_linux: true },
      assets: {
        asset_url_format: `steam/apps/${id}/\${FILENAME}`,
        header: 'header.jpg',
      },
    });
    const mockStoreItems = {
      response: {
        store_items: [
          storeItem(570, 'Dota 2'),
          storeItem(730, 'Counter-Strike: Global Offensive'),
        ],
      },
    };

    fetchMock.mockImplementation((url: string) => {
      if (url.includes('GetMostPlayedGames')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockMostPlayedGames),
        });
      }
      if (url.includes('IStoreBrowseService/GetItems')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockStoreItems),
        });
      }
      return Promise.reject(new Error('Not found'));
    });

    render(await Trending());

    // Check if game names are rendered
    expect(await screen.findByText('Most Played Games')).toBeInTheDocument();
    expect(await screen.findByText('Dota 2')).toBeInTheDocument();
    expect(
      await screen.findByText('Counter-Strike: Global Offensive')
    ).toBeInTheDocument();

    // Verify API calls
    expect(fetchMock).toHaveBeenCalledTimes(2); // Chart + one batched store lookup
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/',
      expect.any(Object)
    );
  });
});
