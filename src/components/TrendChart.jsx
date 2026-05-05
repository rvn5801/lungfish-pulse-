import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { getLevel, LEVEL_META, CITIES } from '../data/mockData';

export function TrendChart({ byCity, weeks, selectedVirus, selectedCity, onCitySelect }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!byCity || !weeks.length || !selectedVirus) return;

    const el  = svgRef.current;
    const W   = el.clientWidth || 800;
    const H   = 340;
    const ml  = 130, mr = 24, mt = 32, mb = 48;
    const iW  = W - ml - mr;
    const iH  = H - mt - mb;

    d3.select(el).selectAll('*').remove();

    const svg = d3.select(el)
      .attr('width', W)
      .attr('height', H);

    const g = svg.append('g').attr('transform', `translate(${ml},${mt})`);

    // Scales
    const x = d3.scalePoint()
      .domain(weeks)
      .range([0, iW])
      .padding(0.2);

    const allVals = CITIES.flatMap(c =>
      weeks.map(w => byCity[c.name]?.[selectedVirus]?.[w] || 0)
    );
    const maxVal = d3.max(allVals) || 100;

    const y = d3.scaleLinear()
      .domain([0, maxVal * 1.1])
      .range([iH, 0]);

    // Grid lines
    g.append('g')
      .selectAll('line.grid')
      .data(y.ticks(5))
      .join('line')
      .attr('class', 'grid')
      .attr('x1', 0).attr('x2', iW)
      .attr('y1', d => y(d)).attr('y2', d => y(d))
      .attr('stroke', 'rgba(255,255,255,0.05)')
      .attr('stroke-width', 0.5);

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${iH})`)
      .call(
        d3.axisBottom(x)
          .tickFormat(d => d.slice(5))
          .tickSize(0)
      )
      .call(ax => ax.select('.domain').remove())
      .call(ax => ax.selectAll('text')
        .attr('fill', 'rgba(148,163,184,0.6)')
        .attr('font-size', 10)
        .attr('font-family', 'monospace')
        .attr('dy', '1.4em')
      );

    // Y axis
    g.append('g')
      .call(d3.axisLeft(y).ticks(5).tickSize(0))
      .call(ax => ax.select('.domain').remove())
      .call(ax => ax.selectAll('text')
        .attr('fill', 'rgba(148,163,184,0.5)')
        .attr('font-size', 10)
        .attr('font-family', 'monospace')
      );

    // Y label
    svg.append('text')
      .attr('transform', `rotate(-90)`)
      .attr('x', -(H / 2))
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('font-size', 10)
      .attr('font-family', 'monospace')
      .attr('fill', 'rgba(148,163,184,0.4)')
      .attr('letter-spacing', '0.05em')
      .text('reads per billion (RPB)');

    // Line generator
    const line = d3.line()
      .x(d => x(d.week))
      .y(d => y(d.rpb))
      .curve(d3.curveCatmullRom.alpha(0.5))
      .defined(d => d.rpb != null);

    // Draw city lines
    CITIES.forEach(city => {
      const data = weeks.map(w => ({
        week: w,
        rpb: byCity[city.name]?.[selectedVirus]?.[w] || 0
      }));

      const isSelected = city.name === selectedCity;
      const lastRpb    = data[data.length - 1]?.rpb || 0;
      const level      = getLevel(selectedVirus, lastRpb);
      const meta       = LEVEL_META[level];
      const color      = isSelected ? meta.color : 'rgba(148,163,184,0.18)';
      const strokeW    = isSelected ? 2.5 : 0.8;

      const cityG = g.append('g')
        .style('cursor', 'pointer')
        .on('click', () => onCitySelect(city.name));

      // Line path
      cityG.append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeW)
        .attr('d', line)
        .attr('stroke-dasharray', function() {
          return this.getTotalLength();
        })
        .attr('stroke-dashoffset', function() {
          return isSelected ? this.getTotalLength() : 0;
        })
        .transition()
        .duration(isSelected ? 900 : 0)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // Dots on selected city
      if (isSelected) {
        cityG.selectAll('circle')
          .data(data)
          .join('circle')
          .attr('cx', d => x(d.week))
          .attr('cy', d => y(d.rpb))
          .attr('r', 3)
          .attr('fill', meta.color)
          .attr('stroke', 'rgba(0,0,0,0.5)')
          .attr('stroke-width', 1)
          .style('opacity', 0)
          .transition()
          .delay((_, i) => i * 60)
          .duration(200)
          .style('opacity', 1);
      }

      // City label on right
      if (isSelected) {
        const lastX = x(weeks[weeks.length - 1]);
        const lastY = y(data[data.length - 1]?.rpb || 0);
        g.append('text')
          .attr('x', lastX + 8)
          .attr('y', lastY + 4)
          .attr('font-size', 10)
          .attr('font-family', 'monospace')
          .attr('fill', meta.color)
          .attr('letter-spacing', '0.03em')
          .text(city.name.split(',')[0]);
      }
    });

    // City labels on Y axis (left)
    const cityLabel = g.append('g');
    CITIES.forEach(city => {
      const lastRpb = byCity[city.name]?.[selectedVirus]?.[weeks[weeks.length - 1]] || 0;
      const level   = getLevel(selectedVirus, lastRpb);
      const meta    = LEVEL_META[level];
      const isSelected = city.name === selectedCity;

      cityLabel.append('text')
        .attr('x', -8)
        .attr('y', y(lastRpb) + 4)
        .attr('text-anchor', 'end')
        .attr('font-size', isSelected ? 11 : 9)
        .attr('font-family', 'monospace')
        .attr('fill', isSelected ? meta.color : 'rgba(148,163,184,0.25)')
        .attr('font-weight', isSelected ? 600 : 400)
        .style('cursor', 'pointer')
        .text(city.name.split(',')[0])
        .on('click', () => onCitySelect(city.name));
    });

  }, [byCity, weeks, selectedVirus, selectedCity]);

  return (
    <svg
      ref={svgRef}
      style={{ width: '100%', display: 'block', overflow: 'visible' }}
    />
  );
}
