function openImages(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("dom-soucy-dj-images",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("images");
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}

async function withImages<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db=await openImages();
  try {
    return await new Promise<T>((resolve,reject)=>{
      const tx=db.transaction("images",mode);
      const request=run(tx.objectStore("images"));
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=()=>reject(tx.error);
    });
  } finally { db.close(); }
}

export const getDjImage=(id:string)=>withImages<Blob | undefined>("readonly",store=>store.get(id));
export const saveDjImage=(id:string,blob:Blob)=>withImages("readwrite",store=>store.put(blob,id));

export async function prepareDjImage(file: File) {
  const original=await createImageBitmap(file);
  try {
    const scale=Math.min(1,1280/Math.max(original.width,original.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(original.width*scale));
    canvas.height=Math.max(1,Math.round(original.height*scale));
    const ctx=canvas.getContext("2d");
    if(!ctx)throw Error("NO_CANVAS");
    ctx.fillStyle="#0a0a0a";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(original,0,0,canvas.width,canvas.height);
    return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("IMAGE_ENCODING")), "image/jpeg",.9));
  } finally { original.close(); }
}
