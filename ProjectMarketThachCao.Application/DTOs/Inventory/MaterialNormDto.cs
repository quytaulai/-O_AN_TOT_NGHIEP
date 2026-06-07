using System;

namespace ProjectMarketThachCao.Application.DTOs.Inventory
{
    public class MaterialNormDto
    {
        public Guid NormId { get; set; }
        public Guid ConstructionTypeId { get; set; }
        public Guid CategoryId { get; set; }
        public string CategoryName { get; set; }
        public decimal Coefficient { get; set; }
    }

    public class CreateMaterialNormDto
    {
        public Guid CategoryId { get; set; }
        public decimal Coefficient { get; set; }
    }

    public class UpdateMaterialNormDto
    {
        public decimal Coefficient { get; set; }
    }
}
