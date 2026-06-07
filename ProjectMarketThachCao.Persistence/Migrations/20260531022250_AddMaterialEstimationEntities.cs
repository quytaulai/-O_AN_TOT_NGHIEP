using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjectMarketThachCao.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddMaterialEstimationEntities : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ConstructionTypes",
                columns: table => new
                {
                    TypeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConstructionTypes", x => x.TypeId);
                });

            migrationBuilder.CreateTable(
                name: "MaterialCategories",
                columns: table => new
                {
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MaterialCategories", x => x.CategoryId);
                });

            migrationBuilder.CreateTable(
                name: "InternalEstimates",
                columns: table => new
                {
                    EstimateId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    QuoteId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ConstructionTypeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TotalArea = table.Column<double>(type: "float", nullable: false),
                    WastagePercent = table.Column<double>(type: "float", nullable: false),
                    TotalMaterialCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    LaborCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    ExpectedProfit = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InternalEstimates", x => x.EstimateId);
                    table.ForeignKey(
                        name: "FK_InternalEstimates_ConstructionTypes_ConstructionTypeId",
                        column: x => x.ConstructionTypeId,
                        principalTable: "ConstructionTypes",
                        principalColumn: "TypeId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_InternalEstimates_Quotes_QuoteId",
                        column: x => x.QuoteId,
                        principalTable: "Quotes",
                        principalColumn: "QuoteId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "MaterialNorms",
                columns: table => new
                {
                    NormId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ConstructionTypeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    QuantityPerM2 = table.Column<double>(type: "float", nullable: false),
                    IsOptional = table.Column<bool>(type: "bit", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MaterialNorms", x => x.NormId);
                    table.ForeignKey(
                        name: "FK_MaterialNorms_ConstructionTypes_ConstructionTypeId",
                        column: x => x.ConstructionTypeId,
                        principalTable: "ConstructionTypes",
                        principalColumn: "TypeId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_MaterialNorms_MaterialCategories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "MaterialCategories",
                        principalColumn: "CategoryId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Materials",
                columns: table => new
                {
                    MaterialId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ContractorId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Unit = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Materials", x => x.MaterialId);
                    table.ForeignKey(
                        name: "FK_Materials_Contractors_ContractorId",
                        column: x => x.ContractorId,
                        principalTable: "Contractors",
                        principalColumn: "ContractorId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Materials_MaterialCategories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "MaterialCategories",
                        principalColumn: "CategoryId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "InternalEstimateItems",
                columns: table => new
                {
                    EstimateItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    EstimateId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    MaterialId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    QuantityCalculated = table.Column<double>(type: "float", nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    TotalPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InternalEstimateItems", x => x.EstimateItemId);
                    table.ForeignKey(
                        name: "FK_InternalEstimateItems_InternalEstimates_EstimateId",
                        column: x => x.EstimateId,
                        principalTable: "InternalEstimates",
                        principalColumn: "EstimateId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_InternalEstimateItems_Materials_MaterialId",
                        column: x => x.MaterialId,
                        principalTable: "Materials",
                        principalColumn: "MaterialId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_InternalEstimateItems_EstimateId",
                table: "InternalEstimateItems",
                column: "EstimateId");

            migrationBuilder.CreateIndex(
                name: "IX_InternalEstimateItems_MaterialId",
                table: "InternalEstimateItems",
                column: "MaterialId");

            migrationBuilder.CreateIndex(
                name: "IX_InternalEstimates_ConstructionTypeId",
                table: "InternalEstimates",
                column: "ConstructionTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_InternalEstimates_QuoteId",
                table: "InternalEstimates",
                column: "QuoteId");

            migrationBuilder.CreateIndex(
                name: "IX_MaterialNorms_CategoryId",
                table: "MaterialNorms",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_MaterialNorms_ConstructionTypeId",
                table: "MaterialNorms",
                column: "ConstructionTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_Materials_CategoryId",
                table: "Materials",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Materials_ContractorId",
                table: "Materials",
                column: "ContractorId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "InternalEstimateItems");

            migrationBuilder.DropTable(
                name: "MaterialNorms");

            migrationBuilder.DropTable(
                name: "InternalEstimates");

            migrationBuilder.DropTable(
                name: "Materials");

            migrationBuilder.DropTable(
                name: "ConstructionTypes");

            migrationBuilder.DropTable(
                name: "MaterialCategories");
        }
    }
}
