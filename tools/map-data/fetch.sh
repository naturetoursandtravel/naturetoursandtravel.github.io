#!/bin/sh
# Downloads what the map scripts need into a work folder (default ./map-work,
# outside the site): elevation tiles and OpenStreetMap roads. About 25 MB.
#   sh tools/map-data/fetch.sh [work folder]
set -e
W="${1:-map-work}"
mkdir -p "$W/tiles" "$W/osm"

# Elevation: Terrarium tiles from the AWS Terrain Tiles open dataset (SRTM, NASA), zoom 9
for x in 381 382 383 384 385 386 387; do
  for y in 213 214 215 216 217; do
    curl -sS --fail -o "$W/tiles/t_${x}_${y}.png" "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/$x/$y.png"
  done
done

# Roads: OpenStreetMap through the Overpass API (© OpenStreetMap contributors, ODbL)
op() { curl -sS --fail -A "static-site-map-build/1.0" --data-urlencode "data=$1" https://overpass-api.de/api/interpreter -o "$2"; sleep 3; }
op '[out:json][timeout:120];area["ISO3166-1"="BT"][admin_level=2]->.a;way(area.a)["highway"~"^(trunk|primary|secondary|tertiary|trunk_link|primary_link)$"];out geom;' "$W/osm/bt.json"
op '[out:json][timeout:120];way(26.20,88.20,27.00,92.20)["highway"~"^(trunk|primary|motorway)$"];out geom;' "$W/osm/in.json"
op '[out:json][timeout:90];way(27.25,89.18,27.48,89.46)["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential|road|track)$"];out geom;' "$W/osm/haa.json"
echo "Done: $W"
