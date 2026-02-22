import { type NextRequest, NextResponse } from "next/server"

function convertUSDToINR(usdPrice: string | number): { usd: number; inr: number; inrFormatted: string } {
  const exchangeRate = 83.5 // Current USD to INR rate

  let numericPrice: number

  if (typeof usdPrice === "string") {
    // Remove currency symbols and extract number
    const cleanPrice = usdPrice.toLowerCase().replace(/[$₹,\s]/g, "")
    numericPrice = Number.parseFloat(cleanPrice) || 0
  } else {
    numericPrice = usdPrice || 0
  }

  const inrPrice = Math.round(numericPrice * exchangeRate)

  return {
    usd: numericPrice,
    inr: inrPrice,
    inrFormatted: `₹${inrPrice.toLocaleString("en-IN")}`,
  }
}

function generateMockFlights(searchData: any) {
  const { from, to, departureDate, returnDate, passengers, class: flightClass } = searchData

  // Define realistic flight routes and airlines
  const routes: Record<string, any> = {
    "kolkata-mumbai": {
      airlines: [
        { name: "IndiGo", code: "6E", logo: "/airline-logos/indigo.png" },
        { name: "SpiceJet", code: "SG", logo: "/airline-logos/spicejet.png" },
        { name: "Air India", code: "AI", logo: "/airline-logos/airindia.png" },
        { name: "Vistara", code: "UK", logo: "/airline-logos/vistara.png" },
      ],
      fromAirport: "CCU",
      toAirport: "BOM",
      duration: "2h 30m",
      basePrice: flightClass === "business" ? 250 : 120,
      aircraft: "Airbus A320",
    },
    "mumbai-kolkata": {
      airlines: [
        { name: "IndiGo", code: "6E", logo: "/airline-logos/indigo.png" },
        { name: "SpiceJet", code: "SG", logo: "/airline-logos/spicejet.png" },
        { name: "Air India", code: "AI", logo: "/airline-logos/airindia.png" },
        { name: "Vistara", code: "UK", logo: "/airline-logos/vistara.png" },
      ],
      fromAirport: "BOM",
      toAirport: "CCU",
      duration: "2h 30m",
      basePrice: flightClass === "business" ? 250 : 120,
      aircraft: "Airbus A320",
    },
    "delhi-mumbai": {
      airlines: [
        { name: "IndiGo", code: "6E", logo: "/airline-logos/indigo.png" },
        { name: "SpiceJet", code: "SG", logo: "/airline-logos/spicejet.png" },
        { name: "Air India", code: "AI", logo: "/airline-logos/airindia.png" },
        { name: "Vistara", code: "UK", logo: "/airline-logos/vistara.png" },
      ],
      fromAirport: "DEL",
      toAirport: "BOM",
      duration: "2h 15m",
      basePrice: flightClass === "business" ? 280 : 140,
      aircraft: "Boeing 737",
    },
    "mumbai-delhi": {
      airlines: [
        { name: "IndiGo", code: "6E", logo: "/airline-logos/indigo.png" },
        { name: "SpiceJet", code: "SG", logo: "/airline-logos/spicejet.png" },
        { name: "Air India", code: "AI", logo: "/airline-logos/airindia.png" },
        { name: "Vistara", code: "UK", logo: "/airline-logos/vistara.png" },
      ],
      fromAirport: "BOM",
      toAirport: "DEL",
      duration: "2h 15m",
      basePrice: flightClass === "business" ? 280 : 140,
      aircraft: "Boeing 737",
    },
    "bangalore-mumbai": {
      airlines: [
        { name: "IndiGo", code: "6E", logo: "/airline-logos/indigo.png" },
        { name: "SpiceJet", code: "SG", logo: "/airline-logos/spicejet.png" },
        { name: "Air India", code: "AI", logo: "/airline-logos/airindia.png" },
        { name: "Vistara", code: "UK", logo: "/airline-logos/vistara.png" },
      ],
      fromAirport: "BLR",
      toAirport: "BOM",
      duration: "1h 45m",
      basePrice: flightClass === "business" ? 220 : 110,
      aircraft: "Airbus A320",
    },
  }

  // Create route key
  const routeKey = `${from.toLowerCase()}-${to.toLowerCase()}`
  const route = routes[routeKey] || routes["kolkata-mumbai"] // fallback

  const flights = []
  const times = ["06:30", "08:45", "11:20", "14:15", "16:40", "19:25", "21:10"]

  for (let i = 0; i < Math.min(route.airlines.length, 6); i++) {
    const airline = route.airlines[i]
    const departureTime = times[i] || times[0]
    const arrivalTime = calculateArrivalTime(departureTime, route.duration)
    const priceVariation = Math.random() * 0.4 - 0.2 // ±20% price variation
    const price = Math.round(route.basePrice * (1 + priceVariation))

    flights.push({
      id: `flight-${i + 1}`,
      airline: airline,
      flightNumber: `${airline.code}${Math.floor(Math.random() * 900) + 100}`,
      departure: {
        airport: route.fromAirport,
        city: from,
        time: departureTime,
        date: departureDate,
      },
      arrival: {
        airport: route.toAirport,
        city: to,
        time: arrivalTime,
        date: departureDate,
      },
      duration: route.duration,
      stops: 0,
      stopCities: [],
      priceUSD: price,
      class: flightClass,
      baggage: flightClass === "business" ? "2 carry-on, 2 checked bags" : "1 carry-on, 1 checked bag",
      amenities:
        flightClass === "business"
          ? ["WiFi", "Entertainment", "Premium Meals", "Priority Boarding", "Lounge Access"]
          : ["WiFi", "Entertainment", "Snacks"],
      aircraft: route.aircraft,
    })
  }

  return flights
}

function calculateArrivalTime(departureTime: string, duration: string): string {
  const [depHour, depMin] = departureTime.split(":").map(Number)
  const [durHour, durMin] = duration
    .match(/(\d+)h\s*(\d+)m/)
    ?.slice(1)
    .map(Number) || [2, 30]

  const totalMinutes = depHour * 60 + depMin + durHour * 60 + durMin
  const arrHour = Math.floor(totalMinutes / 60) % 24
  const arrMin = totalMinutes % 60

  return `${arrHour.toString().padStart(2, "0")}:${arrMin.toString().padStart(2, "0")}`
}

export async function POST(request: NextRequest) {
  try {
    const searchData = await request.json()
    console.log("[v0] Flight search request:", searchData)

    const flights = generateMockFlights(searchData)

    const flightsWithINR = flights.map((flight: any) => {
      const priceConversion = convertUSDToINR(flight.priceUSD)

      return {
        ...flight,
        price: priceConversion.inr, // Main price in INR
        priceUSD: priceConversion.usd,
        priceINR: priceConversion.inr,
        priceFormatted: priceConversion.inrFormatted,
        currency: "INR",
      }
    })

    console.log("[v0] Generated mock flights:", flightsWithINR.length)

    return NextResponse.json({
      success: true,
      flights: flightsWithINR,
      count: flightsWithINR.length,
      searchData,
    })
  } catch (error) {
    console.error("[v0] Flight search error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to search flights",
        flights: [],
      },
      { status: 500 },
    )
  }
}
