export async function submitForm(request, deliver = fetch) {
  const url = new URL(request.url);
  const failure = () => Response.redirect(new URL("/submission-help/", url), 303);
  if (request.method !== "POST") return new Response("Use POST", { status: 405 });
  if (request.headers.get("origin") && request.headers.get("origin") !== url.origin) return failure();
  try {
    const data = await request.formData();
    if (data.get("_honey")) return Response.redirect(new URL("/thank-you/", url), 303);
    const subject = data.get("_subject");
    if (!["Dataset Enquiry","Site Partnership","General Contact","Privacy Request","Unsubscribe"].some(name => subject === `[Form: ${name}]`) || !data.get("email")) return failure();
    const fields = Object.fromEntries([...data].filter(([key,value]) => typeof value === "string" && !key.startsWith("_")));
    const response = await deliver("https://formsubmit.co/ajax/hello@getrawdata.xyz", {
      method:"POST", headers:{"Content-Type":"application/json",Accept:"application/json",Referer:url.origin + "/"}, body:JSON.stringify({...fields,_subject:subject})
    });
    const reply = await response.json();
    if (!response.ok || ![true,"true"].includes(reply.success)) return failure();
    return Response.redirect(new URL("/thank-you/", url), 303);
  } catch { return failure(); }
}
