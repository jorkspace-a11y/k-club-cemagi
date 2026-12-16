type Photo = [file: number, room: string, feature: string]

export type Villa = {
  id: number
  price: string
  beds: number
  baths: number
  build: number
  land: number
  photos: number[]
  gallery: Photo[]
  about: string
  interior: string
}

export const villaPage = (id:number) => './villa-'+id+'.html'
export const villaImage = (id:number,file:number) => './cemagi/unit'+id+'-'+file+'.webp'

export const villas: Villa[] = [
  {
    id: 2, price: '$399,000', beds: 2, baths: 2.5, build: 152, land: 147, photos: [1,3,2,0],
    gallery: [
      [1,'Living room','Open-plan living area'],
      [3,'Pool courtyard','Private courtyard pool'],
      [2,'Bedroom','Bedroom with balcony doors'],
      [0,'Dining table','Dining area beside the kitchen'],
    ],
    about: 'Villa 2 has two bedrooms and a private courtyard pool. The kitchen, dining table and lounge share one open room, with a timber staircase along the far wall.',
    interior: 'The lounge looks out through sliding glass doors onto the pool terrace. Upstairs, a curved timber ceiling runs above the bed, and full-height doors open onto the balcony.',
  },
  {
    id: 3, price: '$449,000', beds: 3, baths: 3.5, build: 191, land: 168, photos: [0,1,3,2],
    gallery: [
      [0,'Pool terrace','Private pool'],
      [1,'Dining room','Poolside dining'],
      [2,'Living room','Enclosed living room'],
      [3,'Bedroom','Timber finishes'],
    ],
    about: 'Villa 3 is a three-bedroom home at K Club Cemagi. Sliding glass doors run the length of the pool, opening directly into the dining and living areas.',
    interior: 'The kitchen faces the dining table and terrace. A timber staircase leads upstairs, where curved wood panels frame the bedroom ceiling.',
  },
  {
    id: 5, price: '$449,000', beds: 3, baths: 3.5, build: 191, land: 188, photos: [0,3,2,1],
    gallery: [
      [0,'Lounge and staircase','Open-plan lounge'],
      [3,'Courtyard pool','Private pool'],
      [2,'Bedroom','Curved timber ceiling'],
      [1,'Living room facing the terrace','Sliding glass doors'],
    ],
    about: 'Villa 5 sits on 188 m² of land, the largest plot of the four villas. The three-bedroom home has 191 m² of building area across two floors.',
    interior: 'A reading chair sits by the window beside the staircase. At the other end, the dining table sits between the kitchen and the glass doors to the courtyard.',
  },
  {
    id: 7, price: '$449,000', beds: 3, baths: 3.5, build: 196, land: 186, photos: [0,1,2,3],
    gallery: [
      [0,'Pool and villa exterior','Private pool'],
      [1,'Living room','Poolside living room'],
      [2,'Bedroom','Timber-lined bedroom'],
      [3,'Terrace','Outdoor seating'],
    ],
    about: 'Villa 7 has three bedrooms and 196 m² of building area, the largest of the four homes. The private pool runs alongside the living and dining rooms.',
    interior: 'From the pool, a row of glass doors opens into the lounge. The staircase rises behind the sofa, with the dining table and kitchen at the other end of the room.',
  },
]
