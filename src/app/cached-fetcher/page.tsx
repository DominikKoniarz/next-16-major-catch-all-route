// import { cacheLife } from "next/cache";

const fetcher = async () => {
	// "use cache"; // this is not needed because the function is already cached

	// cacheLife({ revalidate: 10 }); // revalidate of the entire page is inherited from this function

	await new Promise((resolve) => setTimeout(resolve, 1000));

	return {
		data: {
			name: "John Doe",
			age: 30,
			time: new Date().toISOString(),
		},
	};
};

export default async function CachedFetcherPage() {
	"use cache";

	const data = await fetcher();

	return (
		<div>
			Cached Fetcher Page {data.data.name} {data.data.time}
		</div>
	);
}
