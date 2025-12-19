import { cacheLife } from "next/cache";

function getRandom() {
	return {
		number: Math.random(),
		timestamp: new Date().getTime(),
	};
}

export default async function CategoryCachedDiv() {
	"use cache";

	cacheLife({
		expire: 5,
	});

	const { number, timestamp } = getRandom();

	return (
		<div>
			{number} {timestamp}
		</div>
	);
}
