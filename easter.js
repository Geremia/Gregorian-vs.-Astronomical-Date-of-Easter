#!/usr/bin/env node

function convertjulian(JD) {
  var JD_old=JD;
  JD+=0.5;
  var Z=Math.floor(JD);
  var F=JD-Z; //fractional part
  if (Z < 2299.161)
    var A=Z;
  else {
    var alpha=Math.floor((Z-1867216.25)/36524.25);
    var A=Z+1+alpha-Math.floor(alpha/4);
  }
  var B=A+1524;
  var C=Math.floor((B-122.1)/365.25);
  var D=Math.floor(365.25*C);
  var E=Math.floor((B-D)/30.6001);
  var dayofmonth=B-D-Math.floor(30.6001*E)+F;
  if (E < 14) //month m
    var m=E-1;
  else if (E == 14 || E == 15)
    var m=E-13;
  if (m > 2)
    var year=C-4716;
  else if (m == 1 || m == 2)
    var year=C-4715;
  var weekday=Math.floor(JD_old+1.5)%7;//0=Sunday,1=Monday,...
  return [dayofmonth, m, year, weekday];
}

function vernalequ(year) {//Find [day, month, year] of vernal equinox for given year such that 1000 <= year <= 3000.
  var Y=year/1000;
  var JDE0=2451623.80984+365242.37404*Y+0.05169*Y*Y-0.00411*Y*Y*Y+0.00057*Y*Y*Y*Y;
  var T=(JDE0-2451545.0)/36525;
  var W=(35999.373*T-2.47)*Math.PI/180.; //in radians
  var delta_lambda=1+0.0334*Math.cos(W)+0.0007*Math.cos(2*W);
  var A=[485,203,199,182,156,136,77,74,70,58,52,50,45,44,29,18,17,16,14,12,12,12,9,8];
  var B=[324.96,337.23,342.08,27.85,73.14,171.52,222.54,296.72,243.58,119.81,297.17,21.02,247.54,325.15,60.93,155.12,288.79,198.04,199.76,95.39,287.11,320.81,277.73,15.45];
  C=[1934.136,32964.467,20.186,445267.112,45036.886,22518.443,65928.934,3034.906,9037.513,33718.147,150.678,2281.226,29929.562,31555.956,4443.417,67555.328,4562.452,62894.029,31436.921,14577.848,31931.756,34777.259,1222.114,16859.074];
  var S = 0.0;
  for (var i=0; i < A.length; i++)
    S+=A[i]*Math.cos((B[i]+C[i]*T)*Math.PI/180.);
  var JDE=JDE0+(0.00001*S)/(delta_lambda); //compute Julian date
  return convertjulian(JDE);
}

function fullmoon(yearplusfraction) {//Compute full moon date based on (year)+(fraction of year)
  var k=Math.round((yearplusfraction-2000)*12.3685);
  k+=0.5;//make k correspond to full moon
  var T=k/1236.85;
  var JDE=2451550.09766+29.530588861*k+0.00015437*T*T-0.000000150*T*T*T+0.00000000073*T*T*T*T;
  return convertjulian(JDE);
}

function findeaster(year) {   // return month, day of easter; valid for year ≥ 1583
  var a=year%19;
  var b=year/100|0; var c=year%100;
  var d=b/4|0; var e=b%4;
  var f=(b+8)/25|0;
  var g=(b-f+1)/3|0;
  var h=(19*a+b-d-g+15)%30;
  var i=c/4|0; var k=c%4;
  var l=(32+2*e+2*i-h-k)%7;
  var m=(a+11*h+22*l)/451|0;
  var n=(h+l-7*m+114)/31|0; var p=(h+l-7*m+114)%31;
  return [n, p+1];
}

function fullMoonAfterEquinox(eqxdaymonth, year) {
  var fullmoondaymonth = fullmoon(year)
  var increment=0;
  while (fullmoondaymonth[1] < eqxdaymonth[1] || (fullmoondaymonth[1] == eqxdaymonth[1] && fullmoondaymonth[0] < eqxdaymonth[0])) {//test whether full moon is after equinox
    fullmoondaymonth=fullmoon(year+(increment+=28/30*1/12));//increment in units of lunar orbital period in years
  }
  return fullmoondaymonth;
}

function daysBetween(date1, date2) {
  var d1 = new Date(date1);
  var d2 = new Date(date2);
  var t1 = d1.getTime();
  var t2 = d2.getTime();
  var diff = t2 - t1;
  var days = diff / (1000 * 60 * 60 * 24);
  return days;
}

function getNextSunday(fullMoonDate) {
  const date = new Date(fullMoonDate[2], fullMoonDate[1], fullMoonDate[0]);
  const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, ...
  const daysUntilSunday = (7 - dayOfWeek) % 7; 
  date.setDate(date.getDate() + daysUntilSunday);
  return date;
}

for (var year = 1583; year <= 3000; year++) {
  // Easter date (ecclesiastical algorithm)
  var easterMonthDay = findeaster(year);
  var ecclesiasticalEasterDate = new Date(year, easterMonthDay[0], easterMonthDay[1]);

  // Easter date (astronomical algorithm)
  var equinoxDayMonth = vernalequ(year);
  var fullMoonDayMonth = fullMoonAfterEquinox(equinoxDayMonth, year);
  var astronomicalEasterDate = getNextSunday(fullMoonDayMonth);

  console.log(year, daysBetween(astronomicalEasterDate, ecclesiasticalEasterDate));
}

