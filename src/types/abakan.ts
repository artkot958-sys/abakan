export type MapStyleMode = 'google3d' | 'osm3d' | 'digital' | 'satellite';
export type AtmosphereMode = 'day' | 'sunset' | 'night';

export type LandmarkCategory =
  | 'government'
  | 'culture'
  | 'park'
  | 'sport'
  | 'transport'
  | 'nature';

export interface AbakanLandmark {
  id: string;
  name: string;
  shortName: string;
  category: LandmarkCategory;
  coordinates: [number, number]; // [lon, lat]
  address: string;
  heightMeters: number;
  floors?: number;
  yearBuilt?: string;
  description: string;
  highlights: string[];
  cameraPitch: number;
  cameraBearing: number;
  cameraZoom: number;
  modelType:
    | 'cathedral'
    | 'government'
    | 'museum'
    | 'stadium'
    | 'ferris'
    | 'samokhval'
    | 'railway'
    | 'airport'
    | 'theater'
    | 'sportcomplex'
    | 'bridge'
    | 'university'
    | 'park'
    | 'victory';
}

export interface AbakanDistrict {
  id: string;
  name: string;
  type: string;
  populationEst: string;
  avgFloors: string;
  description: string;
  color: string;
  center: [number, number];
  polygon: [number, number][];
}

export interface LayerVisibility {
  buildings3D: boolean;
  customModels3D: boolean;
  districts: boolean;
  streets: boolean;
  riversAndRelief: boolean;
  trafficPulses: boolean;
  labels: boolean;
}

export interface SelectedFeatureInfo {
  title: string;
  subtitle: string;
  category: string;
  coordinates: [number, number];
  address?: string;
  heightMeters?: number;
  floors?: number;
  yearBuilt?: string;
  description: string;
  highlights?: string[];
  isDistrict?: boolean;
  landmarkId?: string;
}
