export async function GET() {
	return Response.json({
		data: {
			"/blog": "blog",
			"/category": "category",
		},
	});
}
