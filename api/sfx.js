// Streams a sound effect from the Umacut sound library. The CDN keeps a copy, so each file is fetched from storage only once.
const IDS=new Set(["163DvqT8Lrqcsm5TQ9aY5SG7WNuZSamJW", "1RVoITESoeEAsAPfXw6XykwVHbGIUsJPY", "1N4WL6tREkp2vL-sz8TJNWdRqmBnyZ0IN", "1a9r75w3fseSpYPkgELOifa-xKxX6NcNY", "1Jq0aRNDbjAVXwLhWBaXUf_fyFQky_HA-", "1fOn_TuMUy8I8ShjZVDTlJAXvbOBvn8CM", "1_WPTqjQ9e_YvHw7Xx0VkYTJAWogzK_5c", "1ILiKM3r_1qKBtjbx3c3aI5oeZkZbzBUh", "1oKyIdgcQdgPuOs6kBZTMHSWxDmpBCWFW", "1VhGULVv3xdN_cv0Kn11hWoN_MfCfP6r9", "1IhWTn2nqh4WvNkGhqkOBDshP_LB0N32r", "1Wr6hoEB8jAUSd32X_IZWxp7-CQYJ85ue", "107aKzeVIZ1wg3F6wKbtWqimq9XBCDwiE", "1JCsbbb1Zd41M8Ctv8B8MtyWNNFhUqElF", "1vC4KAwLZmFOOUimPBRc6wcuWgxsvxJn0", "1HCIB7weKmN-ki4mojZU2N3kW9gMUI4Rc", "1GIS0vB2wUwgyN9-X8k7tQpYsNSXIDzK8", "13xuNGc4sM8zJ6b8m89zDOVD786Jnp4T_", "19_A_suBNUveuVMeW1y_-JbX2E1vgtwBP", "1ww3SD0LIgiOJGlfy87zLn_OFxQUcm5Yn", "1PbBlV4KvnlMiCW5RqgLutK4fb1EgHAqO", "1HLIyqtOfT57UHSWT4nXsmbqqYMot8Z3n", "1GNHha6YNSbSoY0Va_6u6RvjJkoacX2_n", "106rdFkhIJeWrQQQFqLbadIXvfG9GQDie", "1iA-L_5RSqqI08XVXofFJH-e00eo_wa8b", "1bKu-E1zi6cvX1uO-fy5YwUQesGKiFy9b", "16LkyNYP0D_YGfyw2QIvOcA9gzwiFjo2x", "1sXM5rPJEKDTk9SRMcxUT9Ds1ojDfA4wk", "1pgAt0maaMdBoCBRUD_AgmpGUnhNykiue", "1UenD_tCknMbjYhlrHnkZ54ln5mEf7iqz", "1Sc4yxmt_bMzQhekqxjd4WJE5gBsnKms_", "1S_NpVskOo8mRvjFUOQheqdK0iesH6DkS"]);
module.exports=async(req,res)=>{
  const id=String((req.query&&req.query.id)||'');
  if(!IDS.has(id)){res.statusCode=404;return res.end('not found')}
  try{
    const r=await fetch('https://drive.usercontent.google.com/download?id='+encodeURIComponent(id)+'&export=download&confirm=t');
    if(!r.ok)throw new Error('upstream '+r.status);
    const buf=Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type','audio/mpeg');
    res.setHeader('Access-Control-Allow-Origin','*');
    res.setHeader('Cache-Control','public, max-age=31536000, s-maxage=31536000, immutable');
    res.end(buf);
  }catch(e){res.statusCode=502;res.setHeader('Cache-Control','no-store');res.end('unavailable')}
};
