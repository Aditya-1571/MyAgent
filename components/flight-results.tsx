"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FlightDetailsModal } from "./flight-details-modal"
import { Plane, Clock, MapPin } from "lucide-react"

interface FlightResultsProps {
  results: any[]
  filters: any
}

export function FlightResults({ results, filters }: FlightResultsProps) {
  const [selectedFlight, setSelectedFlight] = useState(null)

  const filteredResults = results.filter((flight) => {
    if (flight.priceINR < filters.priceRange[0] || flight.priceINR > filters.priceRange[1]) return false
    if (filters.stops !== "any" && flight.stops > Number.parseInt(filters.stops)) return false
    if (filters.airlines.length > 0 && !filters.airlines.includes(flight.airline.name)) return false
    return true
  })

  const getAirlineLogo = (airlineName: string) => {
    const logos: { [key: string]: string } = {
      IndiGo: "/indigo-airline-logo-blue.jpg",
      "Air India": "/air-india-airline-logo-red.jpg",
      SpiceJet: "/spicejet-airline-logo-red.jpg",
      Vistara: "/vistara-airline-logo-purple.jpg",
      GoAir: "/goair-airline-logo-orange.jpg",
    }
    return logos[airlineName] || "/abstract-airline-logo.png"
  }

  if (filteredResults.length === 0) {
    return (
      <div className="text-center py-12">
        <Plane className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No flights found</h3>
        <p className="text-muted-foreground">Try adjusting your filters or search criteria</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">
          {filteredResults.length} flight{filteredResults.length !== 1 ? "s" : ""} found
        </h2>
      </div>

      {filteredResults.map((flight) => (
        <Card key={flight.id} className="hover:shadow-lg transition-all duration-200 border-2 hover:border-primary/20">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Left Section - Flight Info */}
              <div className="flex-1 space-y-4">
                {/* Airline Header */}
                <div className="flex items-center gap-3">
                  <img
                    src={getAirlineLogo(flight.airline.name) || "/placeholder.svg"}
                    alt={flight.airline.name}
                    className="w-8 h-8 rounded object-contain flex-shrink-0"
                    onError={(e) => {
                      e.currentTarget.src = "/abstract-airline-logo.png"
                    }}
                  />
                  <div>
                    <div className="font-medium text-sm">{flight.airline.name}</div>
                    <div className="text-xs text-muted-foreground">{flight.flightNumber}</div>
                  </div>
                </div>

                {/* Flight Route */}
                <div className="flex items-center gap-4 overflow-x-auto">
                  {/* Departure */}
                  <div className="flex-shrink-0 text-center">
                    <div className="text-xl font-bold">{flight.departure.time}</div>
                    <div className="text-sm text-muted-foreground">{flight.departure.airport}</div>
                    <div className="text-xs text-muted-foreground capitalize">{flight.departure.city}</div>
                  </div>

                  {/* Flight Path */}
                  <div className="flex-1 flex items-center justify-center min-w-0">
                    <div className="flex items-center gap-2 w-full max-w-32">
                      <div className="h-px bg-border flex-1"></div>
                      <Plane className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div className="h-px bg-border flex-1"></div>
                    </div>
                  </div>

                  {/* Arrival */}
                  <div className="flex-shrink-0 text-center">
                    <div className="text-xl font-bold">{flight.arrival.time}</div>
                    <div className="text-sm text-muted-foreground">{flight.arrival.airport}</div>
                    <div className="text-xs text-muted-foreground capitalize">{flight.arrival.city}</div>
                  </div>
                </div>

                {/* Flight Details */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{flight.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {flight.stops === 0 ? "Non-stop" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
                    </span>
                  </div>
                  {flight.stops > 0 && flight.stopCities && flight.stopCities.length > 0 && (
                    <div className="text-xs">via {flight.stopCities.join(", ")}</div>
                  )}
                </div>
              </div>

              {/* Right Section - Price and Actions */}
              <div className="flex-shrink-0 text-center lg:text-right">
                <div className="text-2xl font-bold text-primary mb-1">{flight.priceFormattedINR}</div>
                <div className="text-sm text-muted-foreground mb-3">per person</div>
                <div className="space-y-2">
                  <Button onClick={() => setSelectedFlight(flight)} className="w-full lg:w-auto">
                    View Details
                  </Button>
                  <Button variant="outline" size="sm" className="w-full lg:w-auto text-xs bg-transparent">
                    Select Flight
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Flight Details Modal */}
      {selectedFlight && (
        <FlightDetailsModal flight={selectedFlight} isOpen={!!selectedFlight} onClose={() => setSelectedFlight(null)} />
      )}
    </div>
  )
}
