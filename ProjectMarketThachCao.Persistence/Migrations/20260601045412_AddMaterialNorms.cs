using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjectMarketThachCao.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddMaterialNorms : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ConstructionMaterialNorms",
                columns: table => new
                {
                    NormId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ConstructionTypeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Coefficient = table.Column<decimal>(type: "decimal(18,4)", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConstructionMaterialNorms", x => x.NormId);
                    table.ForeignKey(
                        name: "FK_ConstructionMaterialNorms_ConstructionTypes_ConstructionTypeId",
                        column: x => x.ConstructionTypeId,
                        principalTable: "ConstructionTypes",
                        principalColumn: "TypeId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ConstructionMaterialNorms_MaterialCategories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "MaterialCategories",
                        principalColumn: "CategoryId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ConstructionMaterialNorms_CategoryId",
                table: "ConstructionMaterialNorms",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_ConstructionMaterialNorms_ConstructionTypeId",
                table: "ConstructionMaterialNorms",
                column: "ConstructionTypeId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ConstructionMaterialNorms");
        }
    }
}
