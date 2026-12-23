import { ContentType, PostStatus } from "generated/prisma/enums"


export type PushNotificationPayload = {
    to: string,
    title: string,
    body: string
}

export type CoordinateType = {
    latitude: number,
    longitude: number
}

// type for destinations point to get the nearest with routes api
export interface DestinationType extends CoordinateType {
    id: number,
    pushToken: string
}

// return type for nearest washer
export interface NearestWashersEta extends DestinationType{
    eta: number
}

export type RouteMatrixResType = {
    destinationIndex: string,
    duration: string,
    distanceMeters: number
}

export type RouteType = {
    distanceMeters: number,
    duration: string
    polyline: {
        encodedPolyline: string
    }
}

export type RouteResType = {
    routes: RouteType[]
    
}

export type GetNearestWasherPayloadType = {
    originCoords: CoordinateType,
    destinationsCoords: DestinationType[]
}

export type RouteApiReturn = {
    distance: number
    eta: string
    route: string
    
} 

export type ClientType = {
    id: number
    name: string |null
    telephone: string
    photoPath: string | null
    lat: number | null
    long: number| null,
}

export type WasherType = {
    id: number
    name: string
    telephone: string
    photoPath: string | null
    lat: number
    long: number,
}

