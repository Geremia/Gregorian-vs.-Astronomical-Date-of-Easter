#!/usr/bin/env gnuplot

set title "(Gregorian - Astronomical) Date of Easter (1583-3000 A.D.)"
set xlabel "Offset (days)"
set ylabel "Number of Occurrences"
set key off
binwidth=1
bin(x,width)=width*floor(x/width)
set terminal pngcairo size 828,512
set output "year_offset.png"
plot 'year_offset.dat' using (bin($2,binwidth)):(1.0) smooth freq with boxes
set output
