"""Car research tools for the Agno agent."""

import json
import re

from agno.tools import Toolkit
from ddgs import DDGS


class CarReviewTools(Toolkit):
    """Tools for searching and comparing car reviews from the web."""

    def __init__(self, max_results: int = 5):
        self.max_results = max_results
        tools = [
            self.search_car_reviews,
            self.compare_cars,
            self.search_car_pricing,
            self.search_car_reliability,
        ]
        super().__init__(name="car_review_tools", tools=tools)

    def search_car_reviews(self, car: str, year: str = "") -> str:
        """Search the internet for reviews of a specific car.

        Args:
            car: The car make and model to search for (e.g. "Toyota Camry").
            year: Optional model year (e.g. "2025").

        Returns:
            str: JSON string of review results with title, url, and snippet.
        """
        query = f"{year} {car} review".strip()
        return self._search(query)

    def compare_cars(self, car_a: str, car_b: str, year: str = "") -> str:
        """Search the internet for head-to-head comparisons between two cars.

        Args:
            car_a: First car make and model (e.g. "Honda Civic").
            car_b: Second car make and model (e.g. "Toyota Corolla").
            year: Optional model year.

        Returns:
            str: JSON string of comparison results with title, url, and snippet.
        """
        query = f"{year} {car_a} vs {car_b} comparison review".strip()
        return self._search(query)

    def search_car_pricing(self, car: str, year: str = "") -> str:
        """Search the internet for pricing information on a specific car.

        Args:
            car: The car make and model (e.g. "Ford Mustang").
            year: Optional model year.

        Returns:
            str: JSON string of pricing results with title, url, and snippet.
        """
        query = f"{year} {car} price MSRP cost".strip()
        return self._search(query)

    def search_car_reliability(self, car: str, year: str = "") -> str:
        """Search the internet for reliability ratings and common issues of a specific car.

        Args:
            car: The car make and model (e.g. "Subaru Outback").
            year: Optional model year.

        Returns:
            str: JSON string of reliability results with title, url, and snippet.
        """
        query = f"{year} {car} reliability rating problems common issues".strip()
        return self._search(query)

    def _search(self, query: str) -> str:
        results = []
        with DDGS() as ddgs:
            for r in ddgs.text(query, max_results=self.max_results):
                results.append({
                    "title": r.get("title", ""),
                    "url": r.get("href", ""),
                    "snippet": r.get("body", ""),
                })
        if not results:
            return json.dumps({"message": f"No results found for: {query}"})
        return json.dumps(results, indent=2)


class CarvanaSearchTools(Toolkit):
    """Tools for searching Carvana listings via web search."""

    def __init__(self, max_listings: int = 20):
        self.max_listings = max_listings
        tools = [self.search_carvana_listings]
        super().__init__(name="carvana_search_tools", tools=tools)

    def search_carvana_listings(self, description: str) -> str:
        """Search Carvana for cars matching a text description. Returns up to 20 listings with price, model, year, mileage, and link.

        Args:
            description: A natural language description of the car the user wants (e.g. "SUV under 25000 with low mileage", "red Toyota Camry 2022", "electric car under 30k", "luxury sedan with leather seats").

        Returns:
            str: JSON array of up to 20 Carvana car listings with year, make, model, price, mileage, and url.
        """
        query = f"site:carvana.com {description}"
        raw_results = []
        with DDGS() as ddgs:
            for r in ddgs.text(query, max_results=self.max_listings * 3):
                raw_results.append({
                    "title": r.get("title", ""),
                    "url": r.get("href", ""),
                    "snippet": r.get("body", ""),
                })

        listings = []
        for r in raw_results:
            parsed = self._parse_listing(r)
            if parsed:
                listings.append(parsed)
            if len(listings) >= self.max_listings:
                break

        if not listings:
            return json.dumps({
                "message": f"No Carvana listings found for: {description}",
                "suggestion": "Try broadening your search (e.g. just the make/model, or a general category like 'SUV' or 'sedan').",
            })

        return json.dumps(listings, indent=2)

    def _parse_listing(self, result: dict) -> dict:
        title = result.get("title", "")
        url = result.get("url", "")
        snippet = result.get("snippet", "")

        if "carvana.com" not in url:
            return {}

        if "/vehicle/" not in url and "/cars/" not in url.lower():
            return {}

        listing = {
            "title": title,
            "url": url,
            "snippet": snippet,
        }

        price_match = re.search(r"\$[\d,]+", title + " " + snippet)
        if price_match:
            listing["price"] = price_match.group(0)

        mile_match = re.search(
            r"([\d,]+)\s*(?:miles|mi\b)", snippet, re.IGNORECASE
        )
        if mile_match:
            listing["mileage"] = mile_match.group(1) + " miles"

        year_match = re.search(r"\b(20[0-2]\d)\b", title)
        if year_match:
            listing["year"] = year_match.group(1)

        return listing
