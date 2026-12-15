export const villas = [
  { id: 2, price: '$399,000', beds: 2, baths: 2.5, build: 152, land: 147, photos: [1,3,0,2] },
  { id: 3, price: '$449,000', beds: 3, baths: 3.5, build: 191, land: 168, photos: [0,1,2,3] },
  { id: 5, price: '$449,000', beds: 3, baths: 3.5, build: 191, land: 188, photos: [0,3,1,2] },
  { id: 7, price: '$449,000', beds: 3, baths: 3.5, build: 196, land: 186, photos: [0,1,2,3] },
]

export type Villa = typeof villas[number]
export const photo = (v:Villa, i:number) => './assets/unit'+v.id+'-'+v.photos[i]+'.jpg'

