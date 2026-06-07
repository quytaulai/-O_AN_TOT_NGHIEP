using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjectMarketThachCao.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddLeadRefundProperties : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AdminRefundNote",
                table: "Leads",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RefundReason",
                table: "Leads",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<byte>(
                name: "RefundStatus",
                table: "Leads",
                type: "tinyint",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AdminRefundNote",
                table: "Leads");

            migrationBuilder.DropColumn(
                name: "RefundReason",
                table: "Leads");

            migrationBuilder.DropColumn(
                name: "RefundStatus",
                table: "Leads");
        }
    }
}
