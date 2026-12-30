// cast.js: the people who come back. Look and clothes never change unless the user says so. New person: add a line here.
// Keys of a person: head size W H D, jaw (wider below), nose, skin, shirt, pants, hair, fr (hairline .5 low - .7 high), tuft, puff, flat (hair under a cap), mous, beard, cap, gamcha, belly, sh (shoulders), rolled (trousers), long (sleeves), bw (eyebrows)
import {Person} from './person.js';
export const CAST={
 bablu:{name:'বাবলু',role:'বাসের হেলপার, ২২ বছর, চটপটে, ভীতু কিন্তু কৌতূহলী',skin:'#cb8a55',shirt:'#d98f3e',pants:'#4d5a78',gamcha:'#c8372d',rolled:true,tuft:true,puff:.02,nose:1.05,jaw:-.05,H:.170,W:.152},
 ramjan:{name:'রমজান ওস্তাদ',role:'বাসের ড্রাইভার, ৫০ বছর, গম্ভীর, কম কথা, সব আগে টের পায়',skin:'#b57a4b',shirt:'#6fa3a0',pants:'#5a4a40',belly:.07,sh:.225,H:.160,W:.168,D:.160,jaw:.10,nose:1.3,mous:true,beard:true,beardc:'#5b5450',mousc:'#4a4441',hair:'#3a3432',flat:true,bw:.014,cap:'#f0ead8',nk:.012},
 ochena:{name:'অচেনা যাত্রী',role:'বাড়তি যাত্রী: ভদ্র, শান্ত, একটু বেশিই শান্ত',skin:'#c9a27c',shirt:'#54493f',pants:'#33302e',gamcha:'#3d3530',gamcha2:'#57493c',veil:'#4a4038',long:true,iris:'#2c2622',jaw:-.03,H:.176,W:.150,nose:1.1,mous:false,hairstyle:'none',hair:'#191614',bw:.010}};
export const person=(id,scene,change={})=>new Person({...CAST[id],...change},scene);
