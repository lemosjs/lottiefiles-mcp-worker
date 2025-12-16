import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { McpAgent } from "agents/mcp";
import { z } from "zod";
import { LottieApiClient } from "./api/LottieApiClient";

// Define our LottieFiles MCP agent with tools
export class LottieFilesMCP extends McpAgent {
	server = new McpServer({
		name: "LottieFiles MCP Server",
		version: "1.0.0",
	});

	private apiClient = new LottieApiClient();

	async init() {
		// Search animations tool
		this.server.tool(
			"search_animations",
			"Search for Lottie animations by keywords, tags, and other criteria. Supports pagination.",
			{
				query: z
					.string()
					.describe(
						"Search keywords that match animation names, descriptions, tags, etc."
					),
				page: z
					.number()
					.int()
					.min(1)
					.default(1)
					.optional()
					.describe("Page number, starting from 1"),
				limit: z
					.number()
					.int()
					.min(1)
					.max(100)
					.default(20)
					.optional()
					.describe("Number of items per page"),
			},
			async ({ query, page, limit }) => {
				try {
					const animations = await this.apiClient.searchAnimations(
						query,
						page ?? 1,
						limit ?? 20
					);
					return {
						content: [
							{
								type: "text",
								text: JSON.stringify(
									{
										count: animations.length,
										animations,
									},
									null,
									2
								),
							},
						],
					};
				} catch (error) {
					return {
						content: [
							{
								type: "text",
								text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
							},
						],
					};
				}
			}
		);

		// Get animation details tool
		this.server.tool(
			"get_animation_details",
			"Get detailed information about a specific Lottie animation, including animation data, preview images, and tags.",
			{
				id: z.string().describe("Unique identifier of the animation"),
			},
			async ({ id }) => {
				try {
					const details = await this.apiClient.getAnimationById(id);
					return {
						content: [
							{
								type: "text",
								text: JSON.stringify(details, null, 2),
							},
						],
					};
				} catch (error) {
					return {
						content: [
							{
								type: "text",
								text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
							},
						],
					};
				}
			}
		);

		// Get popular animations tool
		this.server.tool(
			"get_popular_animations",
			"Get a list of currently popular Lottie animations.",
			{
				page: z
					.number()
					.int()
					.min(1)
					.default(1)
					.optional()
					.describe("Page number, starting from 1"),
				limit: z
					.number()
					.int()
					.min(1)
					.max(100)
					.default(20)
					.optional()
					.describe("Number of items per page"),
			},
			async ({ page, limit }) => {
				try {
					const popular = await this.apiClient.getPopularAnimations(
						page ?? 1,
						limit ?? 20
					);
					return {
						content: [
							{
								type: "text",
								text: JSON.stringify(
									{
										count: popular.length,
										popular,
									},
									null,
									2
								),
							},
						],
					};
				} catch (error) {
					return {
						content: [
							{
								type: "text",
								text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
							},
						],
					};
				}
			}
		);

		// Search animations by user tool
		this.server.tool(
			"search_animations_by_user",
			"Search for Lottie animations created by a specific user.",
			{
				user: z.string().describe("Username to search for"),
				page: z
					.number()
					.int()
					.min(1)
					.default(1)
					.optional()
					.describe("Page number, starting from 1"),
				limit: z
					.number()
					.int()
					.min(1)
					.max(100)
					.default(20)
					.optional()
					.describe("Number of items per page"),
			},
			async ({ user, page, limit }) => {
				try {
					const result = await this.apiClient.getAnimationByUser(
						user,
						page ?? 1,
						limit ?? 20
					);
					return {
						content: [
							{
								type: "text",
								text: JSON.stringify(result, null, 2),
							},
						],
					};
				} catch (error) {
					return {
						content: [
							{
								type: "text",
								text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
							},
						],
					};
				}
			}
		);
	}
}

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext) {
		const url = new URL(request.url);

		if (url.pathname === "/sse" || url.pathname === "/sse/message") {
			return LottieFilesMCP.serveSSE("/sse").fetch(request, env, ctx);
		}

		if (url.pathname === "/mcp") {
			return LottieFilesMCP.serve("/mcp").fetch(request, env, ctx);
		}

		return new Response("LottieFiles MCP Server - Use /sse or /mcp endpoints", {
			status: 200,
		});
	},
};
