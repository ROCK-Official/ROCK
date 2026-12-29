// Netlify runs this by itself after every verified form submission
export const handler = async (event) => {
  const { payload } = JSON.parse(event.body);
  if (payload.form_name !== 'order') return { statusCode: 200 };
  const { name, email, product, quantity, colour } = payload.data;
  const res = await fetch(process.env.MAIL_URL, {
    method: 'POST',
    body: JSON.stringify({ secret: process.env.MAIL_SECRET, name, email, product, quantity, colour }),
  });
  console.log('Mail script replied:', res.status, await res.text());
  return { statusCode: 200 };
};
