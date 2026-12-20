// Ensayo de transporte para Los Sellos del Vado. Ejecutar con node convoy-villas.js.
// El grafo usa los mismos extremos de tramo que planTown. El puente une la red exterior.
function rutaConvoy(town, abierto=true, ancho=2) {
  const origen=[0,48], meta=town.root
  const aristas=[...town.roads]
  if(abierto) aristas.push({a:origen,b:town.gate,r:2})
  const clave=p=>p.join(',')
  const cola=[[origen]], vistos=new Set([clave(origen)])
  for(const ruta of cola){
    const actual=clave(ruta[ruta.length-1])
    if(actual===clave(meta))return ruta
    for(const {a,b,r} of aristas){
      if(2*r<ancho)continue
      const siguiente=clave(a)===actual?b:clave(b)===actual?a:null
      if(!siguiente||vistos.has(clave(siguiente)))continue
      vistos.add(clave(siguiente))
      cola.push([...ruta,siguiente])
    }
  }
  return []
}
if(typeof module!=='undefined'){
  module.exports=rutaConvoy
  if(require.main===module){
    const assert=require('node:assert/strict')
    const red={gate:[0,25],root:[3,1],roads:[
      {a:[0,25],b:[0,8],r:2.15},{a:[3,1],b:[0,8],r:1.7}
    ]}
    assert.deepEqual(rutaConvoy(red),[[0,48],[0,25],[0,8],[3,1]])
    assert.deepEqual(rutaConvoy(red,false),[])
    assert.deepEqual(rutaConvoy(red,true,3.5),[])
    assert.equal(rutaConvoy(JSON.parse(JSON.stringify(red))).length,4)
    console.log('Convoy OK: acceso, cierre, ancho y recarga')
  }
}
