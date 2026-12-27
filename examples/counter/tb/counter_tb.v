// Simulation for the cookbook counter. Prints one line per cycle and
// finishes with "tb ok" or "tb fail".
module counter_tb;
    reg        clk;
    reg        rst_n;
    wire [3:0] q;

    counter dut (
        .clk  (clk),
        .rst_n(rst_n),
        .q    (q)
    );

    initial begin
        $dumpfile("counter.vcd");
        $dumpvars(0, counter_tb);
    end

    initial clk = 1'b0;
    always #5 clk = ~clk;

    integer i;
    integer errors;

    initial begin
        errors = 0;
        rst_n  = 1'b0;
        repeat (2) @(posedge clk);
        @(negedge clk);
        rst_n = 1'b1;
        #1;
        if (q !== 4'd0)
            errors = errors + 1;
        $display("after reset q=%0d", q);

        for (i = 1; i <= 16; i = i + 1) begin
            @(posedge clk);
            #1;
            $display("cycle %0d q=%0d", i, q);
            if (q !== i[3:0])
                errors = errors + 1;
        end

        if (errors == 0)
            $display("tb ok");
        else
            $display("tb fail (%0d)", errors);
        $finish;
    end
endmodule
