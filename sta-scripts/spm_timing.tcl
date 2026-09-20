read_liberty /workspace/openlane-samples/spm.lib
read_verilog /workspace/openlane-samples/spm_netlist.v
link_design spm

create_clock -name clk -period 10 [get_ports clk]

report_checks -path_delay max
report_checks -path_delay min
report_tns
report_wns