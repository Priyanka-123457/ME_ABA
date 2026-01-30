export function getApiUrl(){
  return process.env.NEXT_PUBLIC_API_URL || '';
}

export default { getApiUrl };
