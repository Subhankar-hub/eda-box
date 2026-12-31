# counter

A small Verilog counter taken through the LibreLane flow on Sky130.

```
eda --copy-example counter
cd /opt/eda-work/counter          # or your EDA_WORKSPACE
eda iverilog -g2012 -o /tmp/c.vvp tb/counter_tb.v src/counter.v    # compile the testbench
eda vvp /tmp/c.vvp                                                 # simulate, writes counter.vcd
eda gtkwave counter.vcd                                            # view the waveform
eda yosys -s synth.ys                                              # synthesize only
eda librelane --pdk sky130A config.yaml                            # RTL to GDS
eda klayout runs/*/final/gds/counter.gds                           # view the result
```

Needs the `sky130` PDK (`eda --setup`). Run `eda librelane --help` for all options.
