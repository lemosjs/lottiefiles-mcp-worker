export class LottieApiClient {
	private baseUrl: string;

	constructor(apiUrl?: string) {
		this.baseUrl = apiUrl || "https://lottiefiles.com/api";
	}

	async searchAnimations(query: string, page = 1, limit = 20) {
		try {
			const url = new URL(`${this.baseUrl}/search/get-animations`);
			url.searchParams.set("query", query);
			url.searchParams.set("page", String(page));
			url.searchParams.set("limit", String(limit));
			url.searchParams.set("format", "json");

			const response = await fetch(url.toString());
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			const data = (await response.json()) as {
				data?: { data?: unknown[] };
			};
			return data.data?.data || [];
		} catch (error) {
			if (error instanceof Error) {
				throw new Error(`Failed to search animations: ${error.message}`);
			}
			throw new Error("Failed to search animations: Unknown error");
		}
	}

	async getAnimationById(id: string) {
		try {
			const url = new URL(`${this.baseUrl}/animations/get-animation-data`);
			url.searchParams.set("fileId", id);
			url.searchParams.set("format", "json");

			const response = await fetch(url.toString());
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			return await response.json();
		} catch (error) {
			if (error instanceof Error) {
				throw new Error(`Failed to get animation: ${error.message}`);
			}
			throw new Error("Failed to get animation: Unknown error");
		}
	}

	async getAnimationByUser(user: string, page = 1, limit = 20) {
		try {
			const url = new URL(`${this.baseUrl}/search/get-users`);
			url.searchParams.set("query", user);
			url.searchParams.set("page", String(page));
			url.searchParams.set("limit", String(limit));
			url.searchParams.set("format", "json");

			const response = await fetch(url.toString());
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			return await response.json();
		} catch (error) {
			if (error instanceof Error) {
				throw new Error(`Failed to get animation by user: ${error.message}`);
			}
			throw new Error("Failed to get animation by user: Unknown error");
		}
	}

	async getPopularAnimations(page = 1, limit = 20) {
		try {
			const url = new URL(
				`${this.baseUrl}/iconscout/popular-animations-weekly`
			);
			url.searchParams.set("api", "&sort=popular");
			url.searchParams.set("page", String(page));
			url.searchParams.set("limit", String(limit));
			url.searchParams.set("format", "json");

			const response = await fetch(url.toString());
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			const data = (await response.json()) as {
				popularWeeklyData?: { data?: unknown[] };
			};
			return data.popularWeeklyData?.data || [];
		} catch (error) {
			if (error instanceof Error) {
				throw new Error(`Failed to get popular animations: ${error.message}`);
			}
			throw new Error("Failed to get popular animations: Unknown error");
		}
	}
}
