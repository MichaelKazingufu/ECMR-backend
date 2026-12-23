import { 
    BadRequestException,
    ConflictException,
    ForbiddenException, 
    HttpException, 
    HttpStatus, 
    InternalServerErrorException, 
    NotFoundException, 
    UnauthorizedException } from "@nestjs/common";
import { DestinationType, PushNotificationPayload } from "../types";
import * as cheerio from 'cheerio'
import sanitizeHtml from "sanitize-html";

type ids = {
    id: number
}
// helper function that throws a 500 error
export function internalError(){
    throw new InternalServerErrorException('something went wrong!')
}

// helper function that throws a 404 error
export function notfound(detail?: string){
    throw new NotFoundException(`${detail? detail: 'resource'} introuvable`)
}

// helper function that throws a 403 error
export function forbidden(message? : string){
    throw new ForbiddenException(message? message : "action interdite")
}

// helper function that throws a 401 error
export function unauthorized(message?: string): never{
    throw new UnauthorizedException(message? message : 'action non autorisée')
}

// helper function that receives an array of values and retrieves ids in the shape of [{'id': 1}]
export function idsRetriever(data: any){
    const object : ids[] = []

    data.map(item =>{
        object.push({"id": item.id})
    })

    return object

}

// helper func to format otp ***-***
export function formatOtp(otp: string){
    return otp.replace(/(\d{3})(\d{3})/, '$1-$2')
}

//helper func for too many attemps
export function tooManyRequest(message?: string){
    throw new HttpException(
        message? message : 'Trop des tentatives invalides ', 
        HttpStatus.TOO_MANY_REQUESTS)
}

//helper func for bad request
export function badRequest(message?: string){
    throw new BadRequestException(message? message : 'Erreur de validation')
}

//helper func for conflict exception
export function conflictError(error :any){
    let target = error.meta?.driverAdapterError?.cause?.constraint?.fields[0]

    if(target.includes('email')){
        throw new BadRequestException('email already exists')
    }

    if(target.includes('telephone')){
        throw new BadRequestException(' phone number already exists')
    }
}

// helper function to generate random password for my users
export function generatePassword(){

    let length = 8

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

    let password = ''

    for(let i = 0; i < length; i++){
        const randomIndex = Math.floor(
            Math.random() * chars.length
        )

        password += chars[randomIndex]
    }

    return password;

}  

//helper function to generate temporary username
export function getTemporaryUsername(){
    const username = `user${Math.floor(
        1000000000 + Math.random() * 9000000000
    )}`

    return username
}

// helper function to generate random orderId for my orders
export function generateOrderId(){

    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

    let prefix = ''

    for(let i =0; i < 3; i++){

        prefix = letters[Math.floor(Math.random() * 26)]
    }

    const numbers = Math.floor(1000 + Math.random() * 900000)

    return `${prefix}${numbers}`;

}  

// helper function to send push notification
export async function sendPushNotification(payload: PushNotificationPayload){
    const res = await fetch('https://exp.host/--/api/v2/push/send',{
        method: 'POST',
        headers:{
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    })

    if(res.ok){
        return {
            "success": true,
            "message": "notification sent!"
        }
    }

    return {
        "success": false,
        "message": "failed to send notification !"
    }
}

// format date from ISO to more readable date
export function dateFormater(date: string | Date){
    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    }).format(new Date(date))
}

// calculate the total price of the order
export function calculateTotal(items: any){
    const total = items.reduce((sum, item) =>{
        return sum + item.price;
    }, 0)

    return total
}

// get distance between two user on earth
export function harversineDistance(
    lat1: number,
    long1: number,
    lat2: number,
    long2: number
){
    const R = 6371

    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((long2 - long1) * Math.PI) / 180

    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    
    let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))  
    
    let distance = R * c

    return distance
}


// get 5 nearest washers
export function get5NearestWashers(
    client: CoordinateType,
    washer: WasherPayload 
){

}

type CoordinateType = {
    lat: number,
    long: number,
}

type WasherPayload = {
    id: number
    lat: number | null,
    long: number | null,
    pushToken: string | null
}

// get distance between client and many washers
export const harversineDistanceMany = (clientCoord: CoordinateType, washerCoords: WasherPayload[]) => {

    type WasherCalculated = {
        id: number
        lat: number
        long: number
        distance: number
        pushToken: string | null
    }

    const R = 6371

    const washers: WasherCalculated[] = []

    washerCoords.map(washerCoord => {

        if(washerCoord.lat && washerCoord.long){

            const dLat = ((washerCoord.lat - clientCoord.lat) * Math.PI) / 180
            const dLon = ((washerCoord.long - clientCoord.long) * Math.PI) / 180
        
            const a = 
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos((clientCoord.lat * Math.PI) / 180) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2)
            
            let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))  
            
            let distance = R * c
    
            washers.push({
                id: washerCoord.id,
                lat: washerCoord.lat,
                long: washerCoord.long,
                distance,
                pushToken: washerCoord.pushToken
            })
        }

    })

    const keep5Nearest = washers
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 5)

    return keep5Nearest
}

// convert hours to hours and minutes
function hour2min(hours: number){

    const h = Math.floor(hours)
    const m = Math.round((hours - h) * 60)

    if(h !== 0 && m !== 0){
        return `${h}h ${m} min`
    }

    if(h === 0 && m == 0){
        return 0 + ' min'
    }

    if(h== 0){
        return m + ' min' 
    }

    return h + ' h'
}

// remove null entries in data object before api call
export function cleanData(payload: any) {
  const data = payload.filter(item => item !== null && item !== undefined);

  return data as DestinationType[]
  
}

//convert eta from seconds to human readable
export function ETA2HumanReadable(seconds: string){
    let eta = parseInt(seconds.replace('s',''), 10)
    if(eta < 60){
        return `${eta} sec`
    }

    const minutes = Math.floor(eta / 60)

    if(minutes < 60){
        return `${minutes} min`
    }

    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60

    if(remainingMinutes === 0){
        return `${hours} h`
    }

    return `${hours} h ${remainingMinutes} min `
}

//convert distanceMeters to human readable
export function formatDistance(distance: number){
    if(distance < 1000){
        return `${Math.round(distance)} m`
    }

    const km = distance / 1000

    if(km < 10){
        return `${km.toFixed(1)} Km`
    }

    return `${Math.round(km)} Km`
} 

export function generateSummary(html: string): string {
  const text = cheerio
    .load(html)
    .text()
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= 160) {
    return text;
  }

  const summary = text.slice(0, 160);
  const lastSpace = summary.lastIndexOf(" ");

  return `${summary.slice(0, lastSpace)}...`;
}

import DOMPurify from "isomorphic-dompurify";

export function prepareHtml(html: string) {
  const clean = DOMPurify.sanitize(html);

  const $ = cheerio.load(clean);

  $("img").each((_, img) => {
    $(img)
      .attr("loading", "lazy")
      .addClass("w-full rounded-xl shadow-lg my-6");
  });

  $("a").each((_, a) => {
    $(a)
      .attr("target", "_blank")
      .attr("rel", "noopener noreferrer")
      .addClass("text-blue-600 underline");
  });

  $("pre").addClass("rounded-lg bg-gray-900 text-white p-4 overflow-auto");

  $("blockquote").addClass(
    "border-l-4 border-emerald-500 pl-4 italic text-gray-600"
  );

  return $.html();
}



export function cleanHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "h1",
      "h2",
      "h3",
      "figure",
      "figcaption",
    ]),
    allowedAttributes: {
      "*": ["class"],
      a: ["href", "target", "rel"],
      img: [
        "src",
        "alt",
        "width",
        "height",
        "loading",
        "class",
      ],
    },
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 ** 2) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  if (bytes < 1024 ** 3) {
    return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  }

  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

