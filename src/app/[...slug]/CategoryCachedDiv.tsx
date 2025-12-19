import { getRandomStuff } from "@/src/lib/get-random-stuff";
import { cacheLife } from "next/cache";

export default async function CategoryCachedDiv() {
	"use cache";

	cacheLife({
		expire: 60 * 60,
	});

	const { number, timestamp } = getRandomStuff();

	return (
		<div>
			{number} {timestamp}
		</div>
	);
}
